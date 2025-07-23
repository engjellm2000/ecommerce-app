import http from 'http';

import 'express-async-errors';
import { CustomError, IAuthPayload, IErrorResponse, winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';
import { config } from '@users/config';
import { Application, Request, Response, NextFunction, json, urlencoded } from 'express';
import hpp from 'hpp';
import helmet from 'helmet';
import cors from 'cors';
import { verify } from 'jsonwebtoken';
import compression from 'compression';
import { checkConnection } from '@users/elasticsearch';
import { appRoutes } from '@users/routes';
import { RabbitMQConnection } from '@users/queues/connection';
import { Channel } from 'amqplib';
import { consumeBuyerDirectMessage, consumeReviewFanoutMessages, consumeSeedGigDirectMessages, consumeSellerDirectMessage } from '@users/queues/user.consumer';

const SERVER_PORT = 4003;
const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'usersServer', 'debug');

const start = (app: Application): void => {
  securityMiddleware(app);
  standardMiddleware(app);
  routesMiddleware(app);
  startQueues();
  startElasticSearch();
  usersErrorHandler(app);
  startServer(app);
};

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
    const userChannel: Channel = await RabbitMQConnection.getChannel();
    await consumeBuyerDirectMessage(userChannel);
    await consumeSellerDirectMessage(userChannel);
    await consumeReviewFanoutMessages(userChannel);
    await consumeSeedGigDirectMessages(userChannel);
  } catch (error) {
    log.log('error', 'UsersService startQueues() method error:', error);
  }
};

const startElasticSearch = (): void => {
  checkConnection();
};

const usersErrorHandler = (app: Application): void => {
  app.use((error: IErrorResponse, _req: Request, res: Response, next: NextFunction) => {
    log.log('error', `UsersService ${error.comingFrom}:`, error);
    if (error instanceof CustomError) {
      res.status(error.statusCode).json(error.serializeErrors());
    }
    next();
  });
};

const startServer = (app: Application): void => {
  try {
    const httpServer: http.Server = new http.Server(app);
    log.info(`Users server has started with process id ${process.pid}`);
    httpServer.listen(SERVER_PORT, () => {
      log.info(`Users server running on port ${SERVER_PORT}`);
    });
  } catch (error) {
    log.log('error', 'UsersService startServer() method error:', error);
  }
};


// Ensure this runs only once at startup
export function registerProcessListeners() {
  if (process.listenerCount('unhandledRejection') === 0) {
    process.on('unhandledRejection', async (reason, promise) => {
      console.error('🔥 Unhandled Rejection:', reason);
      console.error('🧩 Promise që shkaktoi problemin:', promise);
      await handleRejection(reason).catch(console.error);
    });
  }

  if (process.listenerCount('uncaughtException') === 0) {
    process.on('uncaughtException', async (error) => {
      console.error('💥 Uncaught Exception:', error);
      await handleException(error).catch(() => process.exit(1));
    });
  }
}

const handleRejection = async (reason: unknown) => {
  console.log('Trajto unhandled rejection:', reason);
};

const handleException = async (error: unknown) => {
  console.log('Trajto exception:', error);
};

// Call this once when the app starts
registerProcessListeners();


export { start };
