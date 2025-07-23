import { config } from '@users/config';
import { winstonLogger } from '@engjellm2000/lib';
import client, { Channel, Connection } from 'amqplib';
import { Logger } from 'winston';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'usersQueueConnection', 'debug');

class RabbitMQConnection {
  private static connection: Connection | null = null;
  private static channel: Channel | null = null;
  private static isConnecting = false;
  private static readonly INITIAL_RETRY_DELAY = 2000; // 2 seconds
  private static readonly MAX_RETRY_DELAY = 30000; // 30 seconds
  private static readonly MAX_RETRY_ATTEMPTS = 3; // Maximum number of retry attempts
  private static currentRetryCount = 0;
  private static retryTimeout: NodeJS.Timeout | null = null;

  public static async getChannel(): Promise<Channel> {
    if (this.channel && this.connection && !this.connection.close) {
      return this.channel;
    }

    if (this.isConnecting) {
      return new Promise<Channel>((resolve, reject) => {
        const checkConnection = () => {
          if (this.channel && this.connection && !this.connection.close) {
            resolve(this.channel);
          } else if (!this.isConnecting) {
            reject(new Error('Connection attempt was aborted'));
          } else {
            setTimeout(checkConnection, 100);
          }
        };
        checkConnection();
      });
    }

    return this.initialize();
  }

  private static async initialize(retryCount = 0): Promise<Channel> {
    this.isConnecting = true;
    this.currentRetryCount = retryCount;

    try {
      // Clean up any existing connection
      await this.cleanup();

      // Check if we've exceeded max retry attempts
      if (retryCount >= this.MAX_RETRY_ATTEMPTS) {
        throw new Error(`Max retry attempts (${this.MAX_RETRY_ATTEMPTS}) reached`);
      }

      // Create new connection with timeout and heartbeat
      this.connection = await client.connect(`${config.RABBITMQ_ENDPOINT}`, {
        heartbeat: 30, // 30 seconds heartbeat
        timeout: 10000 // 10 seconds connection timeout
      });

      // Setup connection event handlers
      this.connection.on('error', (err) => {
        log.error('RabbitMQ connection error:', err);
        this.handleConnectionError();
      });

      this.connection.on('close', () => {
        log.info('RabbitMQ connection closed');
        this.handleConnectionError();
      });

      this.channel = await this.connection.createChannel();
      this.isConnecting = false;
      this.currentRetryCount = 0; // Reset retry count on successful connection
      
      log.info('Users server connected to queue successfully...');
      
      this.setupCloseHandlers();
      return this.channel;
    } catch (error) {
      this.isConnecting = false;
      log.error(`Connection attempt ${retryCount + 1}/${this.MAX_RETRY_ATTEMPTS} failed:`, error);

      // If we've reached max attempts, don't retry anymore
      if (retryCount >= this.MAX_RETRY_ATTEMPTS - 1) {
        throw new Error(`Failed to connect after ${this.MAX_RETRY_ATTEMPTS} attempts`);
      }

      const delay = Math.min(
        this.INITIAL_RETRY_DELAY * Math.pow(2, Math.min(retryCount, 10)),
        this.MAX_RETRY_DELAY
      );

      log.info(`Retrying connection in ${delay}ms...`);
      
      // Return a promise that resolves after the delay and then retries
      return new Promise((resolve) => {
        this.retryTimeout = setTimeout(async () => {
          try {
            const channel = await this.initialize(retryCount + 1);
            resolve(channel);
          } catch (err) {
            // This will propagate the error up if max retries are reached
            throw err;
          }
        }, delay);
      });
    }
  }

  private static handleConnectionError(): void {
    if (this.connection) {
      this.connection.removeAllListeners();
      this.connection = null;
    }
    this.channel = null;
    
    // Only initiate reconnection if we haven't exceeded max attempts
    if (this.currentRetryCount < this.MAX_RETRY_ATTEMPTS) {
      this.retryTimeout = setTimeout(() => {
        this.initialize(this.currentRetryCount + 1).catch(err => {
          log.error('Reconnection attempt failed:', err);
        });
      }, this.INITIAL_RETRY_DELAY);
    }
  }

  private static async cleanup(): Promise<void> {
    try {
      // Clear any pending retry timeouts
      if (this.retryTimeout) {
        clearTimeout(this.retryTimeout);
        this.retryTimeout = null;
      }

      if (this.channel) {
        await this.channel.close().catch(err => log.error('Error closing channel:', err));
      }
      if (this.connection) {
        await this.connection.close().catch(err => log.error('Error closing connection:', err));
      }
    } finally {
      this.channel = null;
      this.connection = null;
    }
  }

  private static setupCloseHandlers(): void {
    // Remove any existing listeners to avoid duplicates
    process.removeAllListeners('SIGINT');
    process.removeAllListeners('SIGTERM');

    const gracefulShutdown = async () => {
      log.info('Closing RabbitMQ connection gracefully...');
      await this.cleanup();
      process.exit(0);
    };

    process.once('SIGINT', gracefulShutdown);
    process.once('SIGTERM', gracefulShutdown);
  }

  public static async close(): Promise<void> {
    await this.cleanup();
    log.info('RabbitMQ connection closed');
  }
}

export { RabbitMQConnection };