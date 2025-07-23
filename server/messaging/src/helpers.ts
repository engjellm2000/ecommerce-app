import path from 'path';
import { config } from 'dotenv';
config(); // Load env vars

import { IEmailLocals, winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';
import nodemailer, { Transporter } from 'nodemailer';
import Email from 'email-templates';

// Logger
const log: Logger = winstonLogger(`${process.env.ELASTIC_SEARCH_URL}`, 'mailTransportHelper', 'debug');

// Email sender function
async function emailTemplates(template: string, receiver: string, locals: IEmailLocals): Promise<void> {
  try {
    // Validate required parameters
    if (!template || !receiver) {
      throw new Error(`Missing required parameters: template=${template}, receiver=${receiver}`);
    }

    // Validate environment variables
    if (!process.env.SENDER_EMAIL || !process.env.SENDER_EMAIL_PASSWORD) {
      throw new Error('Missing email configuration: SENDER_EMAIL or SENDER_EMAIL_PASSWORD not set');
    }

    log.info(`Preparing to send email template: ${template} to ${receiver}`);

    const smtpTransport: Transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.SENDER_EMAIL,
        pass: process.env.SENDER_EMAIL_PASSWORD
      },
      connectionTimeout: 10000,
      greetingTimeout: 5000,
      socketTimeout: 10000
    });

    // Handle transport errors
    smtpTransport.on('error', (err) => {
      log.error('🔥 SMTP Transport error:', err);
      console.error('🔥 Transport error:', err);
    });

    // Verify SMTP connection
    try {
      await smtpTransport.verify();
      log.info('✅ SMTP connection verified successfully');
    } catch (verifyError) {
      log.error('❌ SMTP connection verification failed:', verifyError);
      throw new Error(`SMTP connection failed: ${verifyError instanceof Error ? verifyError.message : verifyError}`);
    }

    const email: Email = new Email({
      message: {
        from: `Ecommerce G App <${process.env.SENDER_EMAIL}>`
      },
      send: true,
      preview: false,
      transport: smtpTransport,
      views: {
        options: {
          extension: 'ejs'
        }
      },
      juice: true,
      juiceResources: {
        preserveImportant: true,
        webResources: {
          relativeTo: path.join(__dirname, '../build')
        }
      }
    });

    // Construct template path
    const templatePath = path.join(__dirname, '..', 'src/emails', template);
    log.info(`Using template path: ${templatePath}`);

    // Send email and await the result
    const result = await email.send({
      template: templatePath,
      message: { 
        to: receiver,
        subject: undefined // Will be loaded from subject.ejs
      },
      locals
    });

    log.info(`✅ Email sent successfully to ${receiver}`, {
      template,
      messageId: result?.messageId,
      response: result?.response
    });
    
    console.log(`✅ Email sent to ${receiver} using template: ${template}`);

    // Close the transport connection
    smtpTransport.close();

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    const errorDetails = {
      template,
      receiver,
      error: errorMessage,
      stack: error instanceof Error ? error.stack : undefined
    };

    log.error('❌ Error sending email:', errorDetails);
    console.error(`❌ Error sending email to ${receiver}:`, errorMessage);
    
    // Re-throw the error so calling functions can handle it
    throw new Error(`Failed to send email template '${template}' to ${receiver}: ${errorMessage}`);
  }
}

export { emailTemplates };