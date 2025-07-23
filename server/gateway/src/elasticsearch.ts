import { winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';
import { config } from '@gateway/config';
import { Client } from '@elastic/elasticsearch';
import { ClusterHealthResponse } from '@elastic/elasticsearch/lib/api/types';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'apiGatewayElasticConnection', 'debug');

class ElasticSearch {
  private elasticSearchClient: Client;

  constructor() {
    this.elasticSearchClient = new Client({
      node: `${config.ELASTIC_SEARCH_URL}`
    });
  }

  public async checkConnection(maxRetries = 3, baseDelay = 1000): Promise<void> {
    let attempt = 0;

    while (true) {
      try {
        log.info('GatewayService Connecting to ElasticSearch...');
        const health: ClusterHealthResponse = await this.elasticSearchClient.cluster.health({});
        log.info(`GatewayService ElasticSearch health status - ${health.status}`);
        break; // connected successfully
      } catch (error) {
        attempt++;
        const delay = Math.min(baseDelay * 2 ** attempt, 10000); // exponential backoff up to 10s

        log.warn(`Attempt ${attempt}: Connection to ElasticSearch failed. Retrying in ${delay}ms...`);
        log.error('GatewayService checkConnection() error:', error);

        if (attempt >= maxRetries) {
          log.error(`Failed to connect to ElasticSearch after ${maxRetries} attempts.`);
          break; // or throw error depending on your failure strategy
        }

        await this.sleep(delay);
      }
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const elasticSearch: ElasticSearch = new ElasticSearch();
