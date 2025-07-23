import { winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';
import { config } from '@gig/config';
import mongoose from 'mongoose';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'gigDatabaseServer', 'debug');

// Retry configuration - adjustable based on your needs
const MAX_RETRY_ATTEMPTS = 3;
const INITIAL_RETRY_DELAY_MS = 1000; // 1 second initial delay
const RETRY_DELAY_EXPONENT = 2; // Exponential backoff factor
const MAX_RETRY_DELAY_MS = 8000; // Maximum 8 seconds between retries

const databaseConnection = async (attempt = 0): Promise<void> => {
  try {
    const options: mongoose.ConnectOptions = {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      family: 4,
    };

    await mongoose.connect(`${config.DATABASE_URL}`, options);
    log.info('Offers service successfully connected to database.');
    
    setupConnectionEventListeners();

  } catch (error) {
    log.error(`Offers service database connection attempt ${attempt + 1} failed:`, error);
    
    if (attempt < MAX_RETRY_ATTEMPTS - 1) {
      const delay = calculateRetryDelay(attempt);
      log.info(`Will retry connection in ${delay}ms... (Attempt ${attempt + 1}/${MAX_RETRY_ATTEMPTS})`);
      
      await new Promise(resolve => setTimeout(resolve, delay));
      return databaseConnection(attempt + 1);
    }
    
    log.error(`Maximum connection attempts (${MAX_RETRY_ATTEMPTS}) reached. Service cannot start without database.`);
    throw new Error('Database connection failed after maximum retry attempts');
  }
};

function calculateRetryDelay(attempt: number): number {
  const calculatedDelay = INITIAL_RETRY_DELAY_MS * Math.pow(RETRY_DELAY_EXPONENT, attempt);
  return Math.min(calculatedDelay, MAX_RETRY_DELAY_MS);
}

function setupConnectionEventListeners(): void {
  mongoose.connection.on('connected', () => {
    log.info('Mongoose connected to DB');
  });
  
  mongoose.connection.on('error', (err) => {
    log.error('Mongoose connection error:', err);
  });
  
  mongoose.connection.on('disconnected', () => {
    log.warn('Mongoose disconnected from DB');
    // Consider implementing reconnection logic here if needed
  });
  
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