import { config } from '@auth/config';
import { winstonLogger } from '@engjellm2000/lib';
import client, { Channel, Connection } from 'amqplib';
import { Logger } from 'winston';
import { EventEmitter } from 'events';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'authQueueConnection', 'debug');

class AuthQueueConnection extends EventEmitter {
  private static instance: AuthQueueConnection;
  private connection: Connection | null = null;
  private channel: Channel | null = null;
  private isConnecting = false;
  private connectionAttempts = 0;
  private readonly MAX_RETRIES = 3;
  private readonly INITIAL_RETRY_DELAY = 1000; // 1 second
  private readonly MAX_RETRY_DELAY = 30000; // 30 seconds
  private retryDelay = this.INITIAL_RETRY_DELAY;
  private connectionTimeout: NodeJS.Timeout | null = null;

  private constructor() {
    super();
  }

  public static getInstance(): AuthQueueConnection {
    if (!AuthQueueConnection.instance) {
      AuthQueueConnection.instance = new AuthQueueConnection();
    }
    return AuthQueueConnection.instance;
  }

  public async getChannel(): Promise<Channel> {
    if (this.channel) return this.channel;
    
    if (this.isConnecting) {
      return new Promise((resolve, reject) => {
        const timeout = setTimeout(() => {
          this.removeListener('connected', onConnected);
          reject(new Error('Connection timeout exceeded'));
        }, 10000); // 10 second timeout for waiting connections

        const onConnected = () => {
          clearTimeout(timeout);
          if (this.channel) {
            resolve(this.channel);
          } else {
            reject(new Error('Connection established but channel is missing'));
          }
        };

        this.once('connected', onConnected);
      });
    }

    return this.connectWithBackoff();
  }

  private async connectWithBackoff(): Promise<Channel> {
    this.isConnecting = true;
    
    try {
      // Clear any pending timeouts
      if (this.connectionTimeout) {
        clearTimeout(this.connectionTimeout);
        this.connectionTimeout = null;
      }

      // Create connection with timeout
      this.connection = await this.createConnectionWithTimeout();
      this.channel = await this.connection.createChannel();
      
      this.connection.on('close', () => this.handleConnectionClose());
      this.connection.on('error', (err) => this.handleConnectionError(err));
      
      log.info('Auth server connected to queue successfully...');
      this.connectionAttempts = 0;
      this.retryDelay = this.INITIAL_RETRY_DELAY;
      this.isConnecting = false;
      this.emit('connected');
      
      return this.channel;
    } catch (error) {
      this.isConnecting = false;
      this.connectionAttempts++;
      
      if (this.connectionAttempts >= this.MAX_RETRIES) {
        log.error(`Max connection attempts (${this.MAX_RETRIES}) reached. Giving up.`);
        throw error;
      }

      // Exponential backoff with jitter
      this.retryDelay = Math.min(
        this.retryDelay * 2 + Math.random() * 1000,
        this.MAX_RETRY_DELAY
      );

      log.warn(`Connection attempt ${this.connectionAttempts} failed. Retrying in ${this.retryDelay/1000} seconds...`);
      
      await new Promise(resolve => {
        this.connectionTimeout = setTimeout(resolve, this.retryDelay);
      });
      
      return this.connectWithBackoff();
    }
  }

  private async createConnectionWithTimeout(): Promise<Connection> {
    return new Promise(async (resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Connection timeout'));
      }, 5000); // 5 second connection timeout

      try {
        const conn = await client.connect(`${config.RABBITMQ_ENDPOINT}`);
        clearTimeout(timeout);
        resolve(conn);
      } catch (err) {
        clearTimeout(timeout);
        reject(err);
      }
    });
  }

  private handleConnectionClose(): void {
    log.warn('RabbitMQ connection closed. Attempting to reconnect...');
    this.cleanup();
    this.connectWithBackoff().catch(err => {
      log.error('Failed to reconnect:', err);
    });
  }

  private handleConnectionError(err: Error): void {
    log.error('RabbitMQ connection error:', err);
    this.cleanup();
    this.connectWithBackoff().catch(err => {
      log.error('Failed to reconnect after error:', err);
    });
  }

  private cleanup(): void {
    if (this.channel) {
      try {
        this.channel.removeAllListeners();
        this.channel = null;
      } catch (err) {
        log.error('Error cleaning up channel:', err);
      }
    }
    if (this.connection) {
      try {
        this.connection.removeAllListeners();
        this.connection = null;
      } catch (err) {
        log.error('Error cleaning up connection:', err);
      }
    }
  }

  public async close(): Promise<void> {
    try {
      if (this.connectionTimeout) {
        clearTimeout(this.connectionTimeout);
        this.connectionTimeout = null;
      }
      if (this.channel) await this.channel.close();
      if (this.connection) await this.connection.close();
    } catch (error) {
      log.error('Error closing connection:', error);
    } finally {
      this.cleanup();
    }
  }
}

// Initialize connection manager
const authQueueConnection = AuthQueueConnection.getInstance();

// Graceful shutdown
const shutdown = async () => {
  await authQueueConnection.close();
  process.exit(0);
};

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

export { authQueueConnection as createConnection };