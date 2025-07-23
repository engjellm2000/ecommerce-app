import { config } from '@gateway/config';
import { winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';
import { redisConnection } from '@gateway/redis/redis.connection';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'gatewayCache', 'debug');

export class GatewayCache {
  private client = redisConnection.client;

  public async saveUserSelectedCategory(key: string, value: string): Promise<void> {
    try {
      if (!key || !value || typeof key !== 'string' || typeof value !== 'string') {
        log.error('saveUserSelectedCategory: Invalid key or value provided', { key, value });
        return;
      }

      await this.ensureConnection();
      await this.client.SET(key, value);
    } catch (error) {
      log.log('error', 'GatewayService Cache saveUserSelectedCategory() method error:', error);
    }
  }

  public async saveLoggedInUserToCache(key: string, value: string): Promise<string[]> {
    try {
      if (!key || !value || typeof key !== 'string' || typeof value !== 'string') {
        log.error('saveLoggedInUserToCache: Invalid key or value provided', { key, value });
        return [];
      }

      await this.ensureConnection();
      const index: number | null = await this.client.LPOS(key, value);
      if (index === null) {
        await this.client.LPUSH(key, value);
        log.info(`User ${value} added`);
      }
      const response: string[] = await this.client.LRANGE(key, 0, -1);
      return response;
    } catch (error) {
      log.log('error', 'GatewayService Cache saveLoggedInUserToCache() method error:', error);
      return [];
    }
  }

  public async getLoggedInUsersFromCache(key: string): Promise<string[]> {
    try {
      if (!key || typeof key !== 'string') {
        log.error('getLoggedInUsersFromCache: Invalid key provided', { key });
        return [];
      }

      await this.ensureConnection();
      const response: string[] = await this.client.LRANGE(key, 0, -1);
      return response;
    } catch (error) {
      log.log('error', 'GatewayService Cache getLoggedInUsersFromCache() method error:', error);
      return [];
    }
  }

  public async removeLoggedInUserFromCache(key: string, value: string): Promise<string[]> {
    try {
      if (!key || !value || typeof key !== 'string' || typeof value !== 'string') {
        log.error('removeLoggedInUserFromCache: Invalid key or value provided', { key, value });
        return [];
      }

      if (key.trim() === '' || value.trim() === '') {
        log.error('removeLoggedInUserFromCache: Empty key or value provided', { key, value });
        return [];
      }

      await this.ensureConnection();
      await this.client.LREM(key, 1, value);
      log.info(`User ${value} removed`);
      const response: string[] = await this.client.LRANGE(key, 0, -1);
      return response;
    } catch (error) {
      log.log('error', 'GatewayService Cache removeLoggedInUserFromCache() method error:', error);
      return [];
    }
  }

  private async ensureConnection(): Promise<void> {
    if (!this.client.isOpen) {
      await redisConnection.redisConnect();
    }
  }
}