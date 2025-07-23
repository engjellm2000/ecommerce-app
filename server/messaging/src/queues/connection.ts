import { config } from '@messaging/config';
import { winstonLogger } from '@engjellm2000/lib';
import client, { Channel, Connection } from 'amqplib';
import { Logger } from 'winston';
import { EventEmitter } from 'events';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'MessagingQueueConnection', 'debug');

class QueueConnection extends EventEmitter {
  private static instance: QueueConnection;
  private connection: Connection | null = null;
  private channel: Channel | null = null;
  private isConnecting = false;
  private retryCount = 0;
  private readonly RETRY_DELAY = 5000; // 5 seconds
  private readonly MAX_RETRIES = 3; // Maximum number of retry attempts
  private retryTimeout: NodeJS.Timeout | null = null;

  private constructor() {
    super();
  }

  public static getInstance(): QueueConnection {
    if (!QueueConnection.instance) {
      QueueConnection.instance = new QueueConnection();
    }
    return QueueConnection.instance;
  }

  public async getChannel(): Promise<Channel> {
    if (this.channel) return this.channel;
    
    if (this.isConnecting) {
      return new Promise((resolve, reject) => {
        const connectedHandler = () => {
          if (this.channel) {
            resolve(this.channel);
          }
          this.removeListener('error', errorHandler);
        };

        const errorHandler = (err: Error) => {
          reject(err);
          this.removeListener('connected', connectedHandler);
        };

        this.once('connected', connectedHandler);
        this.once('error', errorHandler);
      });
    }

    return this.connect();
  }

  private async connect(): Promise<Channel> {
    if (this.retryCount >= this.MAX_RETRIES) {
      const error = new Error(`Max retry attempts (${this.MAX_RETRIES}) reached. Giving up.`);
      this.emit('error', error);
      throw error;
    }

    this.isConnecting = true;
    this.retryCount++;
    
    try {
      // Clear any existing retry timeout
      if (this.retryTimeout) {
        clearTimeout(this.retryTimeout);
        this.retryTimeout = null;
      }

      this.connection = await client.connect(`${config.RABBITMQ_ENDPOINT}`);
      this.channel = await this.connection.createChannel();
      
      this.connection.on('close', () => this.handleConnectionClose());
      this.connection.on('error', (err) => this.handleConnectionError(err));
      
      log.info('Messaging server connected to queue successfully...');
      this.isConnecting = false;
      this.retryCount = 0; // Reset retry count on successful connection
      this.emit('connected');
      
      return this.channel;
    } catch (error) {
      this.isConnecting = false;
      
      if (this.retryCount < this.MAX_RETRIES) {
        log.warn(`Connection attempt ${this.retryCount}/${this.MAX_RETRIES} failed. Retrying in ${this.RETRY_DELAY/1000} seconds...`);
        
        // Wait with timeout instead of blocking
        await new Promise(resolve => {
          this.retryTimeout = setTimeout(resolve, this.RETRY_DELAY);
        });
        
        return this.connect();
      } else {
        const error = new Error(`Max retry attempts (${this.MAX_RETRIES}) reached. Giving up.`);
        this.emit('error', error);
        this.cleanup();
        throw error;
      }
    }
  }

  private handleConnectionClose(): void {
    log.warn('RabbitMQ connection closed. Attempting to reconnect...');
    this.cleanup();
    this.retryCount = 0; // Reset retry count for reconnection attempts
    this.connect().catch(err => {
      log.error('Failed to reconnect:', err);
    });
  }

  private handleConnectionError(err: Error): void {
    log.error('RabbitMQ connection error:', err);
    this.emit('error', err);
  }

  private cleanup(): void {
    if (this.retryTimeout) {
      clearTimeout(this.retryTimeout);
      this.retryTimeout = null;
    }
    
    if (this.channel) {
      this.channel.removeAllListeners();
      try {
        this.channel.close().catch(() => {});
      } catch (e) {}
      this.channel = null;
    }
    
    if (this.connection) {
      this.connection.removeAllListeners();
      try {
        this.connection.close().catch(() => {});
      } catch (e) {}
      this.connection = null;
    }
  }

  public async close(): Promise<void> {
    try {
      this.cleanup();
    } catch (error) {
      log.error('Error closing connection:', error);
    }
  }
}

// Initialize connection manager
const queueConnection = QueueConnection.getInstance();

// Graceful shutdown
const shutdown = async () => {
  await queueConnection.close();
  process.exit(0);
};

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

export { queueConnection as createConnection };