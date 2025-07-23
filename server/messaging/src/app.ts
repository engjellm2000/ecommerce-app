import { winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';
import { config } from '@messaging/config';
import express, { Express } from 'express';
import { start } from '@messaging/server';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'messaging App', 'debug');

function initialize(): void {
  const app: Express = express();
  start(app);
  log.info('Messaging Service Initialized');
}
initialize();