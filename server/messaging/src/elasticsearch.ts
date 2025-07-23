import { Client } from '@elastic/elasticsearch';
import { ClusterHealthResponse } from '@elastic/elasticsearch/lib/api/types';
import { winstonLogger } from '@engjellm2000/lib';
import { config } from '@messaging/config';
import { Logger } from 'winston';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'messagingElasticSearchServer', 'debug');

const elasticSearchClient = new Client({
  node: config.ELASTIC_SEARCH_URL,
  requestTimeout: 30000, // 30 seconds timeout
  maxRetries: 3, // Built-in retry mechanism for individual requests
});

// Exponential backoff configuration
const MAX_RETRIES = 3;
const INITIAL_DELAY = 1000; // 1 second
const MAX_DELAY = 30000; // 30 seconds maximum delay between retries
const FACTOR = 2; // Exponential factor

export async function checkConnection(): Promise<void> {
  let attempt = 0;

  while (attempt < MAX_RETRIES) {
    try {
      const health: ClusterHealthResponse = await elasticSearchClient.cluster.health({});
      log.info(`Messaging Service Elasticsearch health status - ${health.status}`);
      return; // Success - exit the function
    } catch (error) {
      attempt++;
      
      if (attempt >= MAX_RETRIES) {
        log.error('Messaging Service - Elasticsearch connection failed after maximum retries.', { error });
        throw new Error('Elasticsearch connection failed after maximum retries.');
      }

      // Calculate delay with exponential backoff and jitter
      const delay = Math.min(
        INITIAL_DELAY * Math.pow(FACTOR, attempt - 1),
        MAX_DELAY
      ) * (0.5 + Math.random() * 0.5); // Add jitter

      log.warn(`Messaging Service - Connection attempt ${attempt} failed. Retrying in ${Math.round(delay / 1000)} seconds...`, {
        error,
      });

      await new Promise(res => setTimeout(res, delay));
    }
  }
}