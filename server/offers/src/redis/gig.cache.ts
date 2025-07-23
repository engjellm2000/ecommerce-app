import { config } from '@gig/config';
import { winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';
import { client, redisConnect } from '@gig/redis/redis.connection';

const log: Logger = winstonLogger(config.ELASTIC_SEARCH_URL || 'redis://localhost:6379', 'gigCache', 'debug');

const getUserSelectedGigCategory = async (key: string): Promise<string | null> => {
  try {
    await redisConnect(); // Ensure connection is established
    const response = await client.GET(key);
    if (response === null) {
      log.info(`No cache entry found for key: ${key}`);
      return null;
    }
    return response;
  } catch (error) {
    log.error('GigService GigCache getUserSelectedGigCategory() method error:', error);
    throw error; // Propagate error for caller to handle
  }
};

export { getUserSelectedGigCategory };