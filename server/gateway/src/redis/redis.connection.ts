import { config } from '@gateway/config';
import { winstonLogger } from '@engjellm2000/lib';
import { createClient } from 'redis';
import { Logger } from 'winston';

type RedisClient = ReturnType<typeof createClient>;
const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'gatewayRedisConnection', 'debug');

class RedisConnection {
  private static instance: RedisConnection;
  public client: RedisClient;
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;
  private reconnectDelay: number = 1000;

  private constructor() {
    this.client = createClient({
      url: `${config.REDIS_HOST}`,
      socket: {
        connectTimeout: 5000,
        reconnectStrategy: (retries: number) => {
          if (retries > this.maxReconnectAttempts) {
            log.error('Max reconnection attempts reached');
            return new Error('Max reconnection attempts reached');
          }
          this.reconnectAttempts = retries;
          return Math.min(this.reconnectDelay * Math.pow(2, retries), 10000);
        }
      }
    });
    this.setupErrorHandler();
  }

  public static getInstance(): RedisConnection {
    if (!RedisConnection.instance) {
      RedisConnection.instance = new RedisConnection();
    }
    return RedisConnection.instance;
  }

  async redisConnect(): Promise<void> {
    try {
      if (!this.client.isOpen) {
        await this.client.connect();
        log.info(`GatewayService Redis Connection: ${await this.client.ping()}`);
        this.reconnectAttempts = 0; // Reset on successful connection
      }
    } catch (error) {
      log.log('error', 'GatewayService redisConnect() method error:', error);
      throw error; // Rethrow to allow caller to handle
    }
  }

  async shutdown(): Promise<void> {
    try {
      if (this.client.isOpen) {
        await this.client.quit();
        log.info('Redis connection closed gracefully');
      }
    } catch (error) {
      log.error('Error during Redis shutdown:', error);
    }
  }

  private setupErrorHandler(): void {
    this.client.on('error', (error: unknown) => {
      log.error('Redis client error:', error);
    });
    this.client.on('reconnecting', () => {
      log.info(`Reconnecting to Redis, attempt ${this.reconnectAttempts + 1}`);
    });
    this.client.on('end', () => {
      log.warn('Redis connection ended');
    });
  }
}

export const redisConnection: RedisConnection = RedisConnection.getInstance();