import { IEmailLocals, winstonLogger } from '@engjellm2000/lib';
import { config } from '@messaging/config';
import { Channel, ConsumeMessage } from 'amqplib';
import { Logger } from 'winston';
import { sendEmail } from '@messaging/queues/mail.transport';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'emailConsumer', 'debug');

async function setupQueue(channel: Channel, exchangeName: string, routingKey: string, queueName: string) {
  try {
    await channel.assertExchange(exchangeName, 'direct', { durable: true });
    const appQueue = await channel.assertQueue(queueName, { durable: true, autoDelete: false });
    await channel.bindQueue(appQueue.queue, exchangeName, routingKey);
    return appQueue;
  } catch (error) {
    log.error(`Error setting up queue ${queueName}:`, error);
    throw error;
  }
}

async function consumeAuthEmailMessages(channel: Channel): Promise<void> {
  try {
    const exchangeName = 'app-email-messaging';
    const routingKey = 'auth-email';
    const queueName = 'auth-email-queue';
    
    const appQueue = await setupQueue(channel, exchangeName, routingKey, queueName);

    channel.consume(appQueue.queue, async (msg: ConsumeMessage | null) => {
      if (!msg) {
        log.warn('Received null message in consumeAuthEmailMessages');
        return;
      }

      try {
        const { receiverEmail, username, verifyLink, resetLink, template, otp } = JSON.parse(msg.content.toString());
        
        if (!receiverEmail || !template) {
          log.error('Missing required fields in auth email message', { receiverEmail, template });
          channel.nack(msg, false, false);
          return;
        }

        const locals: IEmailLocals = {
          appLink: `${config.CLIENT_URL}`,
          appIcon: 'https://i.ibb.co/s3CV6pw/icon.png',
          username,
          verifyLink,
          resetLink,
          otp
        };
        
        await sendEmail(template, receiverEmail, locals);
        channel.ack(msg);
        log.info(`Auth email sent successfully: ${template} to ${receiverEmail}`);
      } catch (error) {
        log.error('Error processing auth email message:', error);
        channel.nack(msg, false, false);
      }
    }, { noAck: false });

    log.info(`Started consuming messages from ${queueName}`);
  } catch (error) {
    log.error('Error in consumeAuthEmailMessages:', error);
    throw error;
  }
}

async function consumeOrderEmailMessages(channel: Channel): Promise<void> {
  try {
    const exchangeName = 'app-order-messaging';
    const routingKey = 'order-email';
    const queueName = 'order-email-queue';
    
    const appQueue = await setupQueue(channel, exchangeName, routingKey, queueName);

    channel.consume(appQueue.queue, async (msg: ConsumeMessage | null) => {
      if (!msg) {
        log.warn('Received null message in consumeOrderEmailMessages');
        return;
      }

      try {
        const message = JSON.parse(msg.content.toString());
        const { receiverEmail, template } = message;
        
        if (!receiverEmail || !template) {
          log.error('Missing required fields in order email message', { receiverEmail, template });
          channel.nack(msg, false, false);
          return;
        }

        const locals: IEmailLocals = {
          appLink: `${config.CLIENT_URL}`,
          appIcon: 'https://i.ibb.co/s3CV6pw/icon.png',
          ...message
        };

        await sendEmail(template, receiverEmail, locals);
        channel.ack(msg);
        log.info(`Order email sent: ${template} to ${receiverEmail}`);
      } catch (error) {
        log.error('Error processing order email message:', error);
        channel.nack(msg, false, error instanceof SyntaxError);
      }
    }, { noAck: false });

    log.info(`Started consuming messages from ${queueName}`);
  } catch (error) {
    log.error('Error in consumeOrderEmailMessages:', error);
    throw error;
  }
}

export { consumeAuthEmailMessages, consumeOrderEmailMessages };