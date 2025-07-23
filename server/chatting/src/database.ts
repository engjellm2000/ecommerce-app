import { winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';
import { config } from '@chat/config';
import mongoose from 'mongoose';
import { setTimeout } from 'timers/promises';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'chatDatabaseServer', 'debug');

// Configuration for retry behavior
const RETRY_CONFIG = {
  maxAttempts: 3,           // Maximum number of connection attempts
  initialDelayMs: 1000,     // Initial delay between attempts (1s)
  maxDelayMs: 5000,         // Maximum delay between attempts (5s)
  backoffFactor: 2,         // Exponential backoff factor
};

const databaseConnection = async (): Promise<void> => {
  let attempt = 0;
  let lastError: Error | null = null;

  const options: mongoose.ConnectOptions = {
    maxPoolSize: 3,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    family: 4,
  };

  while (attempt < RETRY_CONFIG.maxAttempts) {
    attempt++;
    try {
      await mongoose.connect(`${config.DATABASE_URL}`, options);
      log.info('Chat service successfully connected to database.');
      
      setupConnectionEventListeners();
      return; // Success - exit the function

    } catch (error) {
      lastError = error as Error;
      log.error(`Connection attempt ${attempt} failed:`, error);

      if (attempt < RETRY_CONFIG.maxAttempts) {
        const delay = calculateBackoffDelay(attempt);
        log.info(`Retrying in ${delay}ms...`);
        await setTimeout(delay);
      }
    }
  }

  // If we get here, all attempts failed
  log.error(`Failed to connect after ${RETRY_CONFIG.maxAttempts} attempts`);
  throw lastError ?? new Error('Database connection failed');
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
  });
  
  process.on('SIGINT', async () => {
    await mongoose.connection.close();
    log.info('Mongoose connection closed due to app termination');
    process.exit(0);
  });
}

function calculateBackoffDelay(attempt: number): number {
  const delay = Math.min(
    RETRY_CONFIG.initialDelayMs * Math.pow(RETRY_CONFIG.backoffFactor, attempt - 1),
    RETRY_CONFIG.maxDelayMs
  );
  return delay;
}

export { databaseConnection };