import { Client } from '@elastic/elasticsearch';
import { ClusterHealthResponse } from '@elastic/elasticsearch/lib/api/types';
import { config } from '@order/config';
import { winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'orderElasticSearchServer', 'debug');

const elasticSearchClient = new Client({
  node: `${config.ELASTIC_SEARCH_URL}`,
  // Enable retries with a maximum count
  maxRetries: 3,
  // Add a delay between retries (in milliseconds)
  requestTimeout: 5000,
  // Optional: configure sniffing for better connection handling
  sniffOnStart: true,
  sniffInterval: 60000
});

const checkConnection = async (maxRetries = 5, retryDelay = 3000): Promise<void> => {
  let attempt = 0;
  
  while (attempt < maxRetries) {
    attempt++;
    
    try {
      const health: ClusterHealthResponse = await elasticSearchClient.cluster.health({});
      log.info(`OrderService Elasticsearch health status - ${health.status}`);
      return; // Success - exit the function
    } catch (error) {
      log.warn(`Connection attempt ${attempt}/${maxRetries} failed. ${attempt < maxRetries ? 'Retrying...' : ''}`);
      
      if (attempt < maxRetries) {
        // Wait before retrying (with exponential backoff if desired)
        await new Promise(resolve => setTimeout(resolve, retryDelay));
      } else {
        log.error('Max retry attempts reached. Could not connect to Elasticsearch.');
        throw new Error(`Failed to connect to Elasticsearch after ${maxRetries} attempts`);
      }
    }
  }
};

export {
  checkConnection,
  elasticSearchClient
};