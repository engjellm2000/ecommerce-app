import http from 'http';
import 'express-async-errors';
import { CustomError, IAuthPayload, IErrorResponse, winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';
import { config } from '@gig/config';
import { Application, Request, Response, NextFunction, json, urlencoded } from 'express';
import hpp from 'hpp';
import helmet from 'helmet';
import cors from 'cors';
import { verify } from 'jsonwebtoken';
import compression from 'compression';
import { checkConnection, createIndex } from '@gig/elasticsearch';
import { appRoutes } from '@gig/routes';
import { createConnection } from '@gig/queues/connection';
import { Channel } from 'amqplib';
import { consumeGigDirectMessage, consumeSeedDirectMessages } from '@gig/queues/gig.consumer';

const SERVER_PORT = 4004;
const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'gigServer', 'debug');
let gigChannel: Channel;
let shutdownHandlersRegistered = false;

function start(app: Application): void {
  securityMiddleware(app);
  standardMiddleware(app);
  routesMiddleware(app);
  startQueues();
  startElasticSearch();
  gigErrorHandler(app);
  startServer(app);
  
  if (!shutdownHandlersRegistered) {
    registerShutdownHandlers();
    shutdownHandlersRegistered = true;
  }
}

function securityMiddleware(app: Application): void {
  app.set('trust proxy', 1);
  app.use(hpp());
  app.use(helmet());
  app.use(
    cors({
      origin: config.API_GATEWAY_URL,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
    })
  );
  app.use((req: Request, _res: Response, next: NextFunction) => {
    if (req.headers.authorization) {
      const token = req.headers.authorization.split(' ')[1];
      const payload: IAuthPayload = verify(token, config.JWT_TOKEN!) as IAuthPayload;
      req.currentUser = payload;
    }
    next();
  });
}

function standardMiddleware(app: Application): void {
  app.use(compression());
  app.use(json({ limit: '200mb' }));
  app.use(urlencoded({ extended: true, limit: '200mb' }));
}

function routesMiddleware(app: Application): void {
  appRoutes(app);
}

async function startQueues(): Promise<void> {
  try {
    gigChannel = await createConnection();
    
    // Setup channel event handlers
    gigChannel.on('error', (err: Error) => {
      log.error('RabbitMQ channel error:', err);
      // Implement reconnection logic if needed
    });
    
    gigChannel.on('close', () => {
      log.info('RabbitMQ channel closed');
      // Implement reconnection logic if needed
    });

    await consumeGigDirectMessage(gigChannel);
    await consumeSeedDirectMessages(gigChannel);
  } catch (error) {
    log.error('Failed to initialize queues:', error);
    process.exit(1);
  }
}

function startElasticSearch(): void {
  checkConnection();
  createIndex('gigs');
}

function gigErrorHandler(app: Application): void {
  app.use((error: IErrorResponse, _req: Request, res: Response, next: NextFunction) => {
    log.log('error', `GigService ${error.comingFrom}:`, error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json(error.serializeErrors());
    }
    next();
  });
}

function startServer(app: Application): void {
  try {
    const httpServer: http.Server = new http.Server(app);
    log.info(`Gig server has started with process id ${process.pid}`);
    httpServer.listen(SERVER_PORT, () => {
      log.info(`Gig server running on port ${SERVER_PORT}`);
    });
  } catch (error) {
    log.log('error', 'GigService startServer() method error:', error);
  }
}

async function gracefulShutdown(): Promise<void> {
  try {
    log.info('Starting graceful shutdown...');
    
    if (gigChannel) {
      await gigChannel.close();
    }
    
    log.info('Shutdown complete');
    process.exit(0);
  } catch (err) {
    log.error('Error during shutdown:', err);
    process.exit(1);
  }
}

function registerShutdownHandlers(): void {
  // Remove any existing listeners first to avoid duplicates
  process.removeAllListeners('unhandledRejection');
  process.removeAllListeners('uncaughtException');
  process.removeAllListeners('SIGINT');
  process.removeAllListeners('SIGTERM');

  // Set max listeners to avoid warnings
  process.setMaxListeners(20);

  process.on('unhandledRejection', (reason: unknown) => {
    log.error('Unhandled rejection:', reason);
  });

  process.on('uncaughtException', (error: Error) => {
    log.error('Uncaught exception:', error);
    gracefulShutdown().catch(err => {
      log.error('Error during graceful shutdown:', err);
      process.exit(1);
    });
  });

  process.on('SIGINT', () => {
    gracefulShutdown().catch(err => {
      log.error('Error during graceful shutdown:', err);
      process.exit(1);
    });
  });

  process.on('SIGTERM', () => {
    gracefulShutdown().catch(err => {
      log.error('Error during graceful shutdown:', err);
      process.exit(1);
    });
  });
}

// ... (keep all other functions the same) ...

export { start, gigChannel };