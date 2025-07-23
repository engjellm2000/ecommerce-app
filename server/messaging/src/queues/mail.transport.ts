import { config } from '@messaging/config';
import { emailTemplates } from '@messaging/helpers';
import { IEmailLocals, winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'mailTransport', 'debug');

async function sendEmail(template: string, receiverEmail: string, locals: IEmailLocals): Promise<void> {
  try {
    if (!template || !receiverEmail) {
      throw new Error(`Missing required parameters: template=${template}, receiverEmail=${receiverEmail}`);
    }

    log.info(`Sending email: ${template} to ${receiverEmail}`);
    
    // Await the emailTemplates function to ensure it completes
    await emailTemplates(template, receiverEmail, locals);
    
    log.info(`Email sent successfully: ${template} to ${receiverEmail}`);
  } catch (error) {
    log.error('MessagingService MailTransport sendEmail() method error:', {
      template,
      receiverEmail,
      error: error instanceof Error ? error.message : error
    });
    
    // Re-throw the error so the consumer can handle it appropriately
    throw error;
  }
}

export { sendEmail };