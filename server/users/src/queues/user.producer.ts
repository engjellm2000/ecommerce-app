import { config } from '@users/config';
import { winstonLogger } from '@engjellm2000/lib';
import { Channel } from 'amqplib';
import { Logger } from 'winston';
import { RabbitMQConnection } from '@users/queues/connection';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'usersServiceProducer', 'debug');

const publishDirectMessage = async (
  exchangeName: string,
  routingKey: string,
  message: string,
  logMessage: string
): Promise<void> => {
  let channel: Channel | null = null;
  try {
    channel = await RabbitMQConnection.getChannel();
    await channel.assertExchange(exchangeName, 'direct');
    channel.publish(exchangeName, routingKey, Buffer.from(message));
    log.info(logMessage);
  } catch (error) {
    log.log('error', 'UsersService publishDirectMessage() method error:', error);
    if (channel) {
      try {
        await channel.close();
      } catch (err) {
        log.log('error', 'Error closing channel in publishDirectMessage:', err);
      }
    }
  }
};

export { publishDirectMessage };