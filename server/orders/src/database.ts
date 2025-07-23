import { winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';
import { config } from '@order/config';
import mongoose from 'mongoose';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'orderDatabaseServer', 'debug');

// Configuration for retry logic
const MAX_RETRY_ATTEMPTS = 3;
const INITIAL_RETRY_DELAY_MS = 1000; // 1 second
const MAX_RETRY_DELAY_MS = 5000; // 5 seconds maximum delay

const databaseConnection = async (retryCount = 0): Promise<void> => {
  try {
    const options: mongoose.ConnectOptions = {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      family: 4,
    };

    await mongoose.connect(`${config.DATABASE_URL}`, options);
    log.info('Orders service successfully connected to database.');
    
    setupConnectionEventListeners();

  } catch (error) {
    log.error(`Orders database connection attempt ${retryCount + 1} failed:`, error);
    
    if (retryCount < MAX_RETRY_ATTEMPTS - 1) {
      // Calculate delay with exponential backoff, capped at MAX_RETRY_DELAY_MS
      const delay = Math.min(
        INITIAL_RETRY_DELAY_MS * Math.pow(2, retryCount),
        MAX_RETRY_DELAY_MS
      );
      
      log.info(`Retrying connection in ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return databaseConnection(retryCount + 1);
    } else {
      log.error(`Maximum retry attempts (${MAX_RETRY_ATTEMPTS}) reached. Giving up.`);
      throw new Error('Failed to connect to database after maximum retry attempts');
    }
  }
};

function setupConnectionEventListeners(): void {
  mongoose.connection.on('connected', () => {
    log.info('Mongoose connected to DB');
  });
  
  mongoose.connection.on('error', (err) => {
    log.error('Mongoose connection error:', err);
  });
  
  mongoose.connection.on('disconnected', () => {
    log.warn('Mongoose disconnected from DB');
    // Optionally implement reconnection logic here if needed
  });
  
  // Close connection properly on process termination
  process.on('SIGINT', async () => {
    try {
      await mongoose.connection.close();
      log.info('Mongoose connection closed due to app termination');
      process.exit(0);
    } catch (err) {
      log.error('Error closing mongoose connection:', err);
      process.exit(1);
    }
  });
}

export { databaseConnection };