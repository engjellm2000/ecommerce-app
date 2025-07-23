import { winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';
import { config } from '@users/config';
import mongoose from 'mongoose';
import { setTimeout } from 'timers/promises';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'usersDatabaseServer', 'debug');

// Configuration for retry logic
const MAX_RETRY_ATTEMPTS = 3;
const INITIAL_RETRY_DELAY_MS = 1000; // 1 second
const MAX_RETRY_DELAY_MS = 5000; // 5 seconds maximum delay

const databaseConnection = async (retryCount = 0): Promise<void> => {
  const options: mongoose.ConnectOptions = {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    family: 4,
  };

  try {
    await mongoose.connect(`${config.DATABASE_URL}`, options);
    log.info('Users service successfully connected to database.');
    
    setupConnectionEventListeners();

  } catch (error) {
    log.error(`Attempt ${retryCount + 1} failed to connect to database:`, error);
    
    if (retryCount < MAX_RETRY_ATTEMPTS - 1) {
      // Calculate delay with exponential backoff, but capped at MAX_RETRY_DELAY_MS
      const delay = Math.min(
        INITIAL_RETRY_DELAY_MS * Math.pow(2, retryCount),
        MAX_RETRY_DELAY_MS
      );
      
      log.info(`Retrying in ${delay}ms...`);
      await setTimeout(delay);
      return databaseConnection(retryCount + 1);
    }

    log.error(`Maximum retry attempts (${MAX_RETRY_ATTEMPTS}) reached. Giving up.`);
    throw new Error(`Failed to connect to database after ${MAX_RETRY_ATTEMPTS} attempts`);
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
      log.error('Error closing database connection:', err);
      process.exit(1);
    }
  });
}

export { databaseConnection };