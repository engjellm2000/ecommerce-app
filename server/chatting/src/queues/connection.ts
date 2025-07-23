import { config } from '@chat/config';
import { winstonLogger } from '@engjellm2000/lib';
import client, { Channel, Connection } from 'amqplib';
import { Logger } from 'winston';
import { EventEmitter } from 'events';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'chatQueueConnection', 'debug');

class ChatQueueConnection extends EventEmitter {
  private static instance: ChatQueueConnection;
  private connection: Connection | null = null;
  private channel: Channel | null = null;
  private isConnecting = false;
  private connectionAttempts = 0;
  private readonly MAX_RETRIES = 3;
  private readonly INITIAL_RETRY_DELAY = 2000; // 2 seconds
  private readonly MAX_RETRY_DELAY = 30000; // 30 seconds
  private retryTimer: NodeJS.Timeout | null = null;
  private pendingResolvers: ((channel: Channel) => void)[] = [];
  private pendingRejectors: ((reason?: any) => void)[] = [];

  private constructor() {
    super();
  }

  public static getInstance(): ChatQueueConnection {
    if (!ChatQueueConnection.instance) {
      ChatQueueConnection.instance = new ChatQueueConnection();
    }
    return ChatQueueConnection.instance;
  }

  public async getChannel(): Promise<Channel> {
    if (this.channel) return this.channel;
    
    if (this.isConnecting) {
      return new Promise((resolve, reject) => {
        this.pendingResolvers.push(resolve);
        this.pendingRejectors.push(reject);
      });
    }

    return this.connectWithRetry();
  }

  private async connect(): Promise<Channel> {
    this.cleanupPending();
    this.isConnecting = true;
    
    try {
      this.connection = await client.connect(`${config.RABBITMQ_ENDPOINT}`);
      this.channel = await this.connection.createChannel();
      
      this.connection.on('close', () => this.handleConnectionClose());
      this.connection.on('error', (err) => this.handleConnectionError(err));
      
      log.info('Chat server connected to queue successfully...');
      this.connectionAttempts = 0;
      this.isConnecting = false;
      this.emit('connected');
      this.resolvePending(this.channel);
      
      return this.channel;
    } catch (error) {
      this.isConnecting = false;
      this.cleanup();
      this.rejectPending(error);
      throw error;
    }
  }

  private async connectWithRetry(): Promise<Channel> {
    try {
      return await this.connect();
    } catch (error) {
      this.connectionAttempts++;
      
      if (this.connectionAttempts <= this.MAX_RETRIES) {
        const delay = Math.min(
          this.INITIAL_RETRY_DELAY * Math.pow(2, this.connectionAttempts - 1),
          this.MAX_RETRY_DELAY
        );
        
        log.warn(`Connection attempt ${this.connectionAttempts} failed. Retrying in ${delay/1000} seconds...`);
        
        return new Promise((resolve, reject) => {
          this.retryTimer = setTimeout(() => {
            this.connectWithRetry().then(resolve).catch(reject);
          }, delay);
        });
      }
      
      log.error('Max connection attempts reached. Giving up.');
      throw error;
    }
  }

  private handleConnectionClose(): void {
    log.warn('RabbitMQ connection closed. Attempting to reconnect...');
    this.cleanup();
    this.connectWithRetry().catch(err => {
      log.error('Failed to reconnect:', err);
    });
  }

  private handleConnectionError(err: Error): void {
    log.error('RabbitMQ connection error:', err);
  }

  private cleanup(): void {
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
    
    if (this.channel) {
      this.channel.removeAllListeners();
      this.channel = null;
    }
    
    if (this.connection) {
      this.connection.removeAllListeners();
      this.connection = null;
    }
  }

  private cleanupPending(): void {
    this.pendingResolvers = [];
    this.pendingRejectors = [];
  }

  private resolvePending(channel: Channel): void {
    this.pendingResolvers.forEach(resolve => resolve(channel));
    this.cleanupPending();
  }

  private rejectPending(error: any): void {
    this.pendingRejectors.forEach(reject => reject(error));
    this.cleanupPending();
  }

  public async close(): Promise<void> {
    this.cleanupPending();
    
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
    
    try {
      if (this.channel) await this.channel.close();
      if (this.connection) await this.connection.close();
    } catch (error) {
      log.error('Error closing connection:', error);
    } finally {
      this.cleanup();
      this.isConnecting = false;
      this.connectionAttempts = 0;
    }
  }
}

// Initialize connection manager
const chatQueueConnection = ChatQueueConnection.getInstance();

// Graceful shutdown
const shutdown = async () => {
  await chatQueueConnection.close();
  process.exit(0);
};

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

export { chatQueueConnection as createConnection };