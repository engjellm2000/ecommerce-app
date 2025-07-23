import { config } from '@gig/config';
import { winstonLogger } from '@engjellm2000/lib';
import { createClient, RedisClientType } from 'redis';
import { Logger } from 'winston';

const log: Logger = winstonLogger(config.ELASTIC_SEARCH_URL || 'redis://localhost:6379', 'gigRedisConnection', 'debug');

// Configuration for connection retries
const MAX_RETRY_ATTEMPTS = 3;
const INITIAL_RETRY_DELAY_MS = 100; // Start with 100ms delay
const MAX_RETRY_DELAY_MS = 5000; // Max 5 seconds delay between retries

const client: RedisClientType = createClient({ 
  url: config.REDIS_HOST,
  socket: {
    reconnectStrategy: (attempts: number): number | Error => {
      // Let Redis handle reconnection after our max attempts
      if (attempts > MAX_RETRY_ATTEMPTS) {
        return new Error(`Max reconnect attempts (${MAX_RETRY_ATTEMPTS}) reached`);
      }
      // Exponential backoff with jitter
      const delay = Math.min(
        INITIAL_RETRY_DELAY_MS * Math.pow(2, attempts - 1),
        MAX_RETRY_DELAY_MS
      );
      return delay;
    }
  }
});

let isExplicitDisconnect = false;

/**
 * Establishes Redis connection with retry logic
 * @throws Error if connection fails after max retry attempts
 */
const redisConnect = async (): Promise<void> => {
  if (client.isOpen) {
    return;
  }

  try {
    // Setup error handler only once
    if (!client.listenerCount('error')) {
      client.on('error', (error: unknown) => {
        if (!isExplicitDisconnect) {
          log.error('Redis client error:', error);
        }
      });
    }

    let attempt = 0;
    let lastError: unknown;

    while (attempt < MAX_RETRY_ATTEMPTS) {
      attempt++;
      try {
        await client.connect();
        log.info(`GigService Redis Connection: ${await client.ping()}`);
        return;
      } catch (error) {
        lastError = error;
        if (attempt < MAX_RETRY_ATTEMPTS) {
          const delay = Math.min(
            INITIAL_RETRY_DELAY_MS * Math.pow(2, attempt - 1),
            MAX_RETRY_DELAY_MS
          );
          log.warn(`Redis connection attempt ${attempt} failed. Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }
      }
    }

    log.error(`Failed to connect to Redis after ${MAX_RETRY_ATTEMPTS} attempts`);
    throw lastError instanceof Error ? lastError : new Error(String(lastError));

  } catch (error) {
    log.error('GigService redisConnect() method error:', error);
    throw error;
  }
};

/**
 * Gracefully disconnects Redis client
 */
const disconnectRedis = async (): Promise<void> => {
  if (!client.isOpen) {
    return;
  }

  try {
    isExplicitDisconnect = true;
    await client.quit();
    log.info('Redis client disconnected');
  } catch (error) {
    log.error('Error disconnecting Redis:', error);
    throw error;
  } finally {
    isExplicitDisconnect = false;
  }
};

export { redisConnect, disconnectRedis, client };