import { winstonLogger } from '@engjellm2000/lib';
import 'express-async-errors';
import http from 'http';
import { Application } from 'express';
import { Logger } from 'winston';
import { config } from '@messaging/config';
import { healthRoutes } from '@messaging/routes';
import { checkConnection } from '@messaging/elasticsearch';
import { createConnection } from '@messaging/queues/connection';
import { consumeAuthEmailMessages, consumeOrderEmailMessages } from '@messaging/queues/email.consumer';

const SERVER_PORT = 4001;
const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'messagingServer', 'debug');

export async function start(app: Application): Promise<void> {
  try {
    startServer(app);
    app.use('', healthRoutes());
    await startQueues();
    startElasticSearch();
  } catch (error) {
    log.error('Failed to start messaging service:', error);
    process.exit(1);
  }
}

async function startQueues(): Promise<void> {
  try {
    const channel = await createConnection.getChannel();
    await Promise.all([
      consumeAuthEmailMessages(channel),
      consumeOrderEmailMessages(channel)
    ]);
    log.info('All queue consumers started successfully');
  } catch (error) {
    log.error('Failed to start queue consumers:', error);
    throw error;
  }
}

function startElasticSearch(): void {
  checkConnection();
}

function startServer(app: Application): void {
  try {
    const httpServer: http.Server = new http.Server(app);
    log.info(`Worker with process id of ${process.pid} on messaging server has started`);
    httpServer.listen(SERVER_PORT, () => {
      log.info(`Messaging server running on port ${SERVER_PORT}`);
    });
  } catch (error) {
    log.error('Messaging Service startServer() error:', error);
    throw error;
  }
}

// Process event handlers remain the same
export function registerProcessListeners() {
  if (process.listenerCount('unhandledRejection') === 0) {
    process.on('unhandledRejection', async (reason, promise) => {
      log.error('🔥 Unhandled Rejection:', reason);
      log.error('🧩 Promise that caused the issue:', promise);
      await handleRejection(reason).catch(log.error);
    });
  }

  if (process.listenerCount('uncaughtException') === 0) {
    process.on('uncaughtException', async (error) => {
      log.error('💥 Uncaught Exception:', error);
      await handleException(error).catch(() => process.exit(1));
    });
  }
}

const handleRejection = async (reason: unknown) => {
  log.info('Handling unhandled rejection:', reason);
};

const handleException = async (error: unknown) => {
  log.info('Handling exception:', error);
};

registerProcessListeners();