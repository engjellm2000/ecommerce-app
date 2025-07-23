import http from 'http';
import 'express-async-errors';
import { CustomError, IAuthPayload, IErrorResponse, winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';
import { config } from '@order/config';
import { Application, Request, Response, NextFunction, json, urlencoded } from 'express';
import hpp from 'hpp';
import helmet from 'helmet';
import cors from 'cors';
import { verify } from 'jsonwebtoken';
import compression from 'compression';
import { checkConnection } from '@order/elasticsearch';
import { appRoutes } from '@order/routes';
import { createConnection } from '@order/queues/connection';
import { Channel } from 'amqplib';
import { Server } from 'socket.io';
import { consumerReviewFanoutMessages } from '@order/queues/order.consumer';

const SERVER_PORT = 4006;
const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'orderServer', 'debug');
let orderChannel: Channel;
let socketIOOrderObject: Server;
let shutdownHandlersRegistered = false;

function start(app: Application): void {
  securityMiddleware(app);
  standardMiddleware(app);
  routesMiddleware(app);
  startQueues();
  startElasticSearch();
  orderErrorHandler(app);
  startServer(app);
  
  if (!shutdownHandlersRegistered) {
    registerProcessListeners();
    shutdownHandlersRegistered = true;
  }
}

const securityMiddleware = (app: Application): void => {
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
};

const standardMiddleware = (app: Application): void => {
  app.use(compression());
  app.use(json({ limit: '200mb' }));
  app.use(urlencoded({ extended: true, limit: '200mb' }));
};

const routesMiddleware = (app: Application): void => {
  appRoutes(app);
};

const startQueues = async (): Promise<void> => {
  try {
    orderChannel = await createConnection();
    
    // Setup channel event handlers
    orderChannel.on('error', (err: Error) => {
      log.error('RabbitMQ channel error:', err);
      // Implement reconnection logic if needed
    });
    
    orderChannel.on('close', () => {
      log.info('RabbitMQ channel closed');
      // Implement reconnection logic if needed
    });

    await consumerReviewFanoutMessages(orderChannel);
  } catch (error) {
    log.error('Failed to initialize queues:', error);
    process.exit(1);
  }
};

const startElasticSearch = (): void => {
  checkConnection();
};

const orderErrorHandler = (app: Application): void => {
  app.use((error: IErrorResponse, _req: Request, res: Response) => {
    log.log('error', `OrderService ${error.comingFrom}:`, error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json(error.serializeErrors());
    } else {
      res.status(500).json({ message: 'Internal Server Error', error });
    }
  });
};

const startServer = async (app: Application): Promise<void> => {
  try {
    const httpServer: http.Server = new http.Server(app);
    const socketIO: Server = await createSocketIO(httpServer);
    startHttpServer(httpServer);
    socketIOOrderObject = socketIO;
  } catch (error) {
    log.log('error', 'OrderService startServer() method error:', error);
    process.exit(1);
  }
};

const createSocketIO = async (httpServer: http.Server): Promise<Server> => {
  const io: Server = new Server(httpServer, {
    cors: {
      origin: config.CLIENT_URL,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
    }
  });
  return io;
};

const startHttpServer = (httpServer: http.Server): void => {
  try {
    log.info(`Order server has started with process id ${process.pid}`);
    httpServer.listen(SERVER_PORT, () => {
      log.info(`Order server running on port ${SERVER_PORT}`);
    });
  } catch (error) {
    log.log('error', 'OrderService startHttpServer() method error:', error);
    process.exit(1);
  }
};

async function gracefulShutdown(): Promise<void> {
  try {
    log.info('Starting graceful shutdown...');
    
    if (orderChannel) {
      await orderChannel.close();
    }
    
    if (socketIOOrderObject) {
      socketIOOrderObject.close();
    }
    
    log.info('Shutdown complete');
    process.exit(0);
  } catch (err) {
    log.error('Error during shutdown:', err);
    process.exit(1);
  }
}

function registerProcessListeners(): void {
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

export { start, orderChannel, socketIOOrderObject };