import { config } from '@review/config';
import { winstonLogger } from '@engjellm2000/lib';
import client, { Channel, Connection } from 'amqplib';
import { Logger } from 'winston';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'reviewQueueConnection', 'debug');

// Cache connections and channels
let cachedConnection: Connection | null = null;
let cachedChannel: Channel | null = null;
let isConnecting = false;

// Connection retry configuration
const CONNECTION_CONFIG = {
  initialRetryDelay: 2000, // 2 seconds initial delay
  maxRetryDelay: 30000,    // 30 seconds max delay
  maxRetryAttempts: 3,     // Max 5 attempts before giving up
  connectionTimeout: 10000, // 10 seconds connection timeout
  heartbeat: 30            // 30 seconds heartbeat
};

// Track retry attempts
let currentRetryAttempts = 0;

async function createConnection(): Promise<Channel> {
  // Return cached channel if available and connection is valid
  if (cachedChannel?.connection && cachedChannel.connection.connection.serverProperties) {
    return cachedChannel;
  }

  // If already connecting, wait and return the result
  if (isConnecting) {
    log.info('Connection attempt already in progress, waiting...');
    await new Promise(resolve => setTimeout(resolve, 1000));
    return createConnection();
  }

  isConnecting = true;
  
  try {
    // Clean up any existing connection
    await cleanupExistingConnection();

    log.info(`Attempting RabbitMQ connection (attempt ${currentRetryAttempts + 1}/${CONNECTION_CONFIG.maxRetryAttempts})`);

    // Create new connection with timeout and heartbeat
    cachedConnection = await client.connect(`${config.RABBITMQ_ENDPOINT}`, {
      heartbeat: CONNECTION_CONFIG.heartbeat,
      timeout: CONNECTION_CONFIG.connectionTimeout
    });

    // Setup connection event handlers
    cachedConnection.on('error', (err) => {
      log.error('RabbitMQ connection error:', err);
      scheduleReconnection();
    });

    cachedConnection.on('close', () => {
      log.info('RabbitMQ connection closed');
      scheduleReconnection();
    });

    cachedChannel = await cachedConnection.createChannel();
    await cachedChannel.assertQueue(config.RABBITMQ_ENDPOINT!);
    
    setupCleanupHandlers(cachedChannel, cachedConnection);
    
    log.info('Review server connected to queue successfully');
    currentRetryAttempts = 0; // Reset retry counter on success
    return cachedChannel;
  } catch (error) {
    currentRetryAttempts++;
    
    if (currentRetryAttempts >= CONNECTION_CONFIG.maxRetryAttempts) {
      log.error(`Max retry attempts (${CONNECTION_CONFIG.maxRetryAttempts}) reached. Giving up.`);
      throw new Error('Max connection attempts reached');
    }

    const delay = calculateRetryDelay();
    log.error(`Connection attempt failed. Retrying in ${delay}ms...`, error);
    
    await new Promise(resolve => setTimeout(resolve, delay));
    return createConnection();
  } finally {
    isConnecting = false;
  }
}

async function cleanupExistingConnection(): Promise<void> {
  if (cachedConnection) {
    try {
      // Remove listeners to prevent memory leaks
      cachedConnection.removeAllListeners();
      await cachedConnection.close();
    } catch (error) {
      log.error('Error closing existing connection:', error);
    } finally {
      cachedConnection = null;
      cachedChannel = null;
    }
  }
}

function calculateRetryDelay(): number {
  // Exponential backoff with jitter
  const baseDelay = Math.min(
    CONNECTION_CONFIG.initialRetryDelay * Math.pow(2, currentRetryAttempts - 1),
    CONNECTION_CONFIG.maxRetryDelay
  );
  // Add jitter to avoid thundering herd problem
  return baseDelay * (0.7 + Math.random() * 0.3); // 70-100% of calculated delay
}

function scheduleReconnection(): void {
  if (cachedConnection) {
    cachedConnection.removeAllListeners();
    cachedConnection = null;
  }
  cachedChannel = null;
  
  if (currentRetryAttempts < CONNECTION_CONFIG.maxRetryAttempts) {
    const delay = calculateRetryDelay();
    log.info(`Scheduling reconnection in ${delay}ms...`);
    
    setTimeout(() => {
      createConnection().catch(err => {
        log.error('Reconnection attempt failed:', err);
      });
    }, delay);
  } else {
    log.error('Max reconnection attempts reached. Manual intervention required.');
  }
}

function setupCleanupHandlers(channel: Channel, connection: Connection): void {
  const cleanup = async (signal?: string) => {
    if (signal) {
      log.info(`Received ${signal}, closing RabbitMQ connection...`);
    } else {
      log.info('Closing RabbitMQ connection...');
    }

    try {
      if (channel) await channel.close().catch(err => log.error('Error closing channel:', err));
      if (connection) await connection.close().catch(err => log.error('Error closing connection:', err));
    } finally {
      cachedConnection = null;
      cachedChannel = null;
      process.exit(0);
    }
  };

  // Clean up existing listeners
  process.removeAllListeners('SIGINT');
  process.removeAllListeners('SIGTERM');
  process.removeAllListeners('beforeExit');

  // Add new listeners
  process.once('SIGINT', () => cleanup('SIGINT'));
  process.once('SIGTERM', () => cleanup('SIGTERM'));
  process.once('beforeExit', () => cleanup());
}

export { createConnection };