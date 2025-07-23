import { config } from '@order/config';
import { winstonLogger } from '@engjellm2000/lib';
import client, { Channel, Connection } from 'amqplib';
import { Logger } from 'winston';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'orderQueueConnection', 'debug');

// Connection cache with type safety
let connectionCache: {
  connection: Connection;
  channel: Channel;
} | null = null;

// Track if cleanup handlers are registered
let cleanupRegistered = false;

// Retry configuration
const RETRY_CONFIG = {
  maxAttempts: 3,          // Maximum number of connection attempts
  initialDelay: 1000,       // Initial delay in ms (1s)
  maxDelay: 30000,          // Maximum delay between retries (30s)
  backoffFactor: 2,         // Exponential backoff factor
  resetAfter: 60000         // Reset retry count after 60s of successful connection
};

let currentRetryCount = 0;
let lastRetryTimestamp = 0;

async function createConnection(): Promise<Channel> {
  // Return cached channel if available
  if (connectionCache?.channel) {
    return connectionCache.channel;
  }

  // Check if we've exceeded max retries
  if (currentRetryCount >= RETRY_CONFIG.maxAttempts) {
    const timeSinceLastAttempt = Date.now() - lastRetryTimestamp;
    if (timeSinceLastAttempt < RETRY_CONFIG.resetAfter) {
      throw new Error(`Max connection attempts (${RETRY_CONFIG.maxAttempts}) reached. Please check RabbitMQ server.`);
    }
    
    // Reset counter if enough time has passed
    currentRetryCount = 0;
  }

  try {
    const connection: Connection = await client.connect(`${config.RABBITMQ_ENDPOINT}`, {
      frameMax: 131072, // 128KB (safe and common)
    });
    const channel: Channel = await connection.createChannel();

    // Setup event handlers
    connection.on('error', (err: Error) => {
      log.error('RabbitMQ connection error:', err);
      handleConnectionLoss();
    });

    connection.on('close', () => {
      log.info('RabbitMQ connection closed');
      handleConnectionLoss();
    });

    log.info('Order server connected to queue successfully...');
    
    // Reset retry counter on successful connection
    currentRetryCount = 0;
    lastRetryTimestamp = 0;

    if (!cleanupRegistered) {
      setupConnectionCleanup(channel, connection);
      cleanupRegistered = true;
    }

    // Cache the connection
    connectionCache = { connection, channel };
    return channel;
  } catch (error) {
    currentRetryCount++;
    lastRetryTimestamp = Date.now();
    
    // Calculate delay with exponential backoff, capped at maxDelay
    const delay = Math.min(
      RETRY_CONFIG.initialDelay * Math.pow(RETRY_CONFIG.backoffFactor, currentRetryCount - 1),
      RETRY_CONFIG.maxDelay
    );

    log.warn(`Connection attempt ${currentRetryCount}/${RETRY_CONFIG.maxAttempts} failed. Retrying in ${delay}ms...`);
    
    // Wait for the calculated delay before retrying
    await new Promise(resolve => setTimeout(resolve, delay));
    return createConnection();
  }
}

function handleConnectionLoss(): void {
  connectionCache = null;
  
  // Only attempt reconnection if we haven't exceeded max retries
  if (currentRetryCount < RETRY_CONFIG.maxAttempts) {
    const delay = Math.min(
      RETRY_CONFIG.initialDelay * Math.pow(RETRY_CONFIG.backoffFactor, currentRetryCount),
      RETRY_CONFIG.maxDelay
    );
    
    currentRetryCount++;
    lastRetryTimestamp = Date.now();
    
    log.warn(`Attempting reconnection (${currentRetryCount}/${RETRY_CONFIG.maxAttempts}) in ${delay}ms...`);
    setTimeout(() => createConnection(), delay).unref(); // unref() prevents this from keeping Node.js running
  } else {
    log.error(`Max reconnection attempts (${RETRY_CONFIG.maxAttempts}) reached. Manual intervention required.`);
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