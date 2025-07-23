import { Client } from '@elastic/elasticsearch';
import { ClusterHealthResponse } from '@elastic/elasticsearch/lib/api/types';
import { config } from '@users/config';
import { winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'usersElasticSearchServer', 'debug');

const elasticSearchClient = new Client({
  node: `${config.ELASTIC_SEARCH_URL}`,
  // Enable retries with a maximum count
  maxRetries: 3,
  // Wait between retries (exponential backoff)
  requestTimeout: 60000,
  // Other connection options for better resource management
  sniffOnStart: false,
  sniffInterval: false
});

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 3000; // 3 seconds between retries

const checkConnection = async (): Promise<boolean> => {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const health: ClusterHealthResponse = await elasticSearchClient.cluster.health({});
      log.info(`UsersService Elasticsearch health status - ${health.status}`);
      return true;
    } catch (error) {
      if (attempt < MAX_RETRIES) {
        log.warn(`Connection attempt ${attempt} failed. ${attempt < MAX_RETRIES ? 'Retrying...' : ''}`);
        await new Promise(resolve => setTimeout(resolve, RETRY_DELAY_MS));
      } else {
        log.error('Max connection attempts reached. Giving up.');
        log.error('UsersService checkConnection() method error:', error);
      }
    }
  }
  return false;
};

export { checkConnection, elasticSearchClient };