import { winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';
import { config } from '@review/config';
import { Pool, PoolConfig } from 'pg';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'reviewDatabaseServer', 'debug');

const poolConfig: PoolConfig = {
  host: `${config.DATABASE_HOST}`,
  user: `${config.DATABASE_USER}`,
  password: `${config.DATABASE_PASSWORD}`,
  port: 5432,
  database: `${config.DATABASE_NAME}`,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
  // ssl: config.NODE_ENV === 'production' ? {
  //   rejectUnauthorized: true
  //   // ca: config.DATABASE_CA_CERT // if you have a CA cert
  // } : false
};

const pool: Pool = new Pool(poolConfig);

pool.on('error', (error: Error) => {
  log.log('error', 'pg client error', error);
  process.exit(-1);
});

const createTableText = `
  CREATE TABLE IF NOT EXISTS public.reviews (
    id SERIAL UNIQUE,
    gigId text NOT NULL,
    reviewerId text NOT NULL,
    orderId text NOT NULL,
    sellerId text NOT NULL,
    review text NOT NULL,
    reviewerImage text NOT NULL,
    reviewerUsername text NOT NULL,
    country text NOT NULL,
    reviewType text NOT NULL,
    rating integer DEFAULT 0 NOT NULL,
    createdAt timestamp DEFAULT CURRENT_DATE,
    PRIMARY KEY (id)
  );

  CREATE INDEX IF NOT EXISTS gigId_idx ON public.reviews (gigId);
  CREATE INDEX IF NOT EXISTS sellerId_idx ON public.reviews (sellerId);
`;

const databaseConnection = async (maxRetries = 3, initialRetryDelay = 1000): Promise<void> => {
  let retries = 0;
  
  while (retries < maxRetries) {
    try {
      const client = await pool.connect();
      try {
        client.release();
        log.info('Review service successfully connected to postgresql database.');
        await pool.query(createTableText);
        return;
      } catch (queryError) {
        client.release();
        log.error('ReviewService - Error executing initial queries', queryError);
        throw queryError;
      }
    } catch (error) {
      retries++;
      
      if (retries >= maxRetries) {
        log.error(`ReviewService - Final connection attempt (${retries}/${maxRetries}) failed`);
        throw error;
      }
      
      // Exponential backoff with jitter
      const delay = Math.min(
        initialRetryDelay * Math.pow(2, retries - 1) + Math.random() * 500,
        30000 // Maximum delay of 30 seconds
      );
      
      log.warn(`ReviewService - Connection attempt ${retries}/${maxRetries} failed. Retrying in ${Math.round(delay)}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
};

export { databaseConnection, pool };