import { config } from '@gig/config';
import { winstonLogger } from '@engjellm2000/lib';
import { Channel } from 'amqplib';
import { Logger } from 'winston';
import { createConnection } from '@gig/queues/connection';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'gigServiceProducer', 'debug');

const publishDirectMessage = async (
  channel: Channel | null,
  exchangeName: string,
  routingKey: string,
  message: string,
  logMessage: string,
  maxRetries = 3,
  retryDelay = 1000
): Promise<boolean> => {
  let retryCount = 0;
  let lastError: unknown;

  while (retryCount < maxRetries) {
    try {
      if (!channel) {
        channel = await createConnection() as Channel;
      }

      await channel.assertExchange(exchangeName, 'direct', { durable: true });
      const messageSent = channel.publish(exchangeName, routingKey, Buffer.from(message), {
        persistent: true
      });

      if (!messageSent) {
        throw new Error('Failed to publish message');
      }

      log.info(logMessage);
      return true;
    } catch (error) {
      lastError = error;
      retryCount++;
      log.warn(`Publish attempt ${retryCount} failed. ${retryCount < maxRetries ? 'Retrying...' : ''}`);

      if (retryCount < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, retryDelay));
        channel = null; // Force new connection on retry
      }
    }
  }

  log.error('GigService publishDirectMessage() method failed after retries:', lastError);
  return false;
};

export { publishDirectMessage };