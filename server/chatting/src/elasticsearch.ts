import { Client } from '@elastic/elasticsearch';
import { ClusterHealthResponse } from '@elastic/elasticsearch/lib/api/types';
import { config } from '@chat/config';
import { winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'chatElasticSearchServer', 'debug');

// Configure client with connection pooling and timeouts
const elasticSearchClient = new Client({
  node: `${config.ELASTIC_SEARCH_URL}`,
  maxRetries: 3, // Limit retry attempts
  requestTimeout: 5000, // 5 seconds timeout
  pingTimeout: 3000, // 3 seconds for ping
  sniffOnStart: false // Disable sniffing to reduce initial load
});

const checkConnection = async (maxAttempts = 5, delayMs = 3000): Promise<void> => {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      // Use a lightweight ping check instead of full cluster health when possible
      const health: ClusterHealthResponse = await elasticSearchClient.cluster.health({
        timeout: '2s', // Short timeout for health check
        wait_for_status: 'yellow', // Don't wait for green status in development
        filter_path: 'status' // Only return the status field to reduce payload
      });
      
      log.info(`ChatService Elasticsearch health status - ${health.status}`);
      return; // Success - exit function
    } catch (error) {
      log.warn(`Connection attempt ${attempt}/${maxAttempts} failed`);
      
      if (attempt === maxAttempts) {
        log.error('Final connection attempt failed. Giving up.');
        throw error; // Rethrow after last attempt
      }
      
      // Exponential backoff with jitter
      const jitter = Math.random() * 1000;
      const waitTime = Math.min(delayMs * Math.pow(2, attempt - 1) + jitter, 30000);
      
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
  }
};

// Graceful shutdown handler
const closeConnection = async (): Promise<void> => {
  try {
    await elasticSearchClient.close();
    log.info('Elasticsearch connection closed gracefully');
  } catch (error) {
    log.error('Error closing Elasticsearch connection:', error);
  }
};

export {
  elasticSearchClient,
  checkConnection,
  closeConnection
};