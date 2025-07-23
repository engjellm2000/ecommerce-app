import { winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';
import { config } from '@auth/config';
import { Sequelize } from 'sequelize';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'authDatabaseServer', 'debug');

// Validate environment variable
if (!process.env.MYSQL_DB) {
  throw new Error('MYSQL_DB environment variable is not defined');
}

export const sequelize: Sequelize = new Sequelize(process.env.MYSQL_DB, {
  dialect: 'mysql',
  logging: false,
  dialectOptions: {
    multipleStatements: true
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  retry: {
    max: 3, // Maximum number of retries
    match: [
      /SequelizeConnectionError/,
      /SequelizeConnectionRefusedError/,
      /SequelizeHostNotFoundError/,
      /SequelizeHostNotReachableError/,
      /SequelizeInvalidConnectionError/,
      /SequelizeConnectionTimedOutError/
    ]
  }
});

export async function databaseConnection(): Promise<void> {
  const maxRetries = 5;
  let retries = 0;
  const retryDelay = 1000;

  while (retries < maxRetries) {
    try {
      await sequelize.authenticate();
      log.info('AuthService Mysql database connection has been established successfully.');
      return;
    } catch (error) {
      retries++;
      log.error(`Auth Service - Unable to connect to database. Retry ${retries}/${maxRetries}`);
      
      if (retries === maxRetries) {
        log.log('error', 'AuthService databaseConnection() method error:', error);
        throw error;
      }
      
      await new Promise(resolve => setTimeout(resolve, retryDelay * retries));
    }
  }
}

export async function closeDatabaseConnection(): Promise<void> {
  try {
    await sequelize.close();
    log.info('AuthService Mysql database connection has been closed.');
  } catch (error) {
    log.error('Auth Service - Error closing database connection:', error);
  }
}

// Graceful shutdown handler
process.on('SIGTERM', async () => {
  await closeDatabaseConnection();
  process.exit(0);
});

process.on('SIGINT', async () => {
  await closeDatabaseConnection();
  process.exit(0);
});