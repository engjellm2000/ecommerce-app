import { config } from '@auth/config';
import { winstonLogger } from '@engjellm2000/lib';
import { Channel } from 'amqplib';
import { Logger } from 'winston';
import { createConnection } from '@auth/queues/connection';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'authServiceProducer', 'debug');

export async function publishDirectMessage(
  channel: Channel,
  exchangeName: string,
  routingKey: string,
  message: string,
  logMessage: string
): Promise<void> {
  try {
    if (!channel) {
      channel = await createConnection.getChannel();
    }

    // Ensure exchange exists with durability
    await channel.assertExchange(exchangeName, 'direct', { durable: true });
    
    // Publish with confirmation
    const published = channel.publish(exchangeName, routingKey, Buffer.from(message));
    if (!published) {
      throw new Error('Message could not be published');
    }
    
    log.info(logMessage);
  } catch (error) {
    log.error('Error in publishDirectMessage:', error);
    throw error; // Re-throw to let caller handle it
  }
}