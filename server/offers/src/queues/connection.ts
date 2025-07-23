import { config } from '@gig/config';
import { winstonLogger } from '@engjellm2000/lib';
import client, { Channel, Connection } from 'amqplib';
import { Logger } from 'winston';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'gigQueueConnection', 'debug');

// Connection cache
let connectionCache: {
  connection: Connection;
  channel: Channel;
} | null = null;

// Track cleanup function to avoid duplicate listeners
let cleanupRegistered = false;

// Connection parameters
const MAX_RETRY_ATTEMPTS = 3;
const INITIAL_RETRY_DELAY = 1000; // 1 second
const MAX_RETRY_DELAY = 30000; // 30 seconds

/**
 * Create a RabbitMQ connection with retry logic
 * @param attempt Current attempt number (starts at 1)
 * @param lastDelay Last delay used for backoff
 * @returns Promise<Channel>
 */
async function createConnection(attempt = 1, lastDelay = INITIAL_RETRY_DELAY): Promise<Channel> {
  if (connectionCache?.channel) {
    return connectionCache.channel;
  }

  try {
    log.debug(`Attempting RabbitMQ connection (attempt ${attempt}/${MAX_RETRY_ATTEMPTS})`);
    const connection: Connection = await client.connect(`${config.RABBITMQ_ENDPOINT}`);
    const channel: Channel = await connection.createChannel();

    // Setup event handlers
    connection.on('error', (err: Error) => {
      log.error('RabbitMQ connection error:', err);
      connectionCache = null;
    });

    connection.on('close', () => {
      log.info('RabbitMQ connection closed');
      connectionCache = null;
      // Auto-reconnect on connection close with backoff
      const nextDelay = Math.min(lastDelay * 2, MAX_RETRY_DELAY);
      setTimeout(() => createConnection(1, nextDelay), nextDelay);
    });

    log.info('Gig server connected to queue successfully...');
    
    if (!cleanupRegistered) {
      setupConnectionCleanup(channel, connection);
      cleanupRegistered = true;
    }

    // Cache the connection
    connectionCache = { connection, channel };
    return channel;
  } catch (error) {
    if (attempt >= MAX_RETRY_ATTEMPTS) {
      log.error(`Max connection attempts (${MAX_RETRY_ATTEMPTS}) reached. Giving up.`);
      throw new Error('Failed to establish RabbitMQ connection after maximum attempts');
    }

    // Calculate next delay with exponential backoff
    const nextDelay = Math.min(lastDelay * 2, MAX_RETRY_DELAY);
    log.warn(`Connection failed (attempt ${attempt}). Retrying in ${nextDelay}ms...`);
    
    await new Promise(resolve => setTimeout(resolve, nextDelay));
    return createConnection(attempt + 1, nextDelay);
  }
}

function setupConnectionCleanup(channel: Channel, connection: Connection): void {
  const cleanUp = async () => {
    try {
      if (channel) await channel.close();
      if (connection) await connection.close();
    } catch (err) {
      log.error('Error cleaning up RabbitMQ connection:', err);
    } finally {
      connectionCache = null;
      process.exit(0);
    }
  };

  // Remove any existing listeners first
  process.removeAllListeners('SIGINT');
  process.removeAllListeners('SIGTERM');
  
  process.once('SIGINT', cleanUp);
  process.once('SIGTERM', cleanUp);
}

export { createConnection };