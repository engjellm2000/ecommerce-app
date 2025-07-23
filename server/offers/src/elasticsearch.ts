import { Client } from '@elastic/elasticsearch';
import { ClusterHealthResponse, CountResponse, GetResponse } from '@elastic/elasticsearch/lib/api/types';
import { config } from '@gig/config';
import { ISellerGig, winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'gigElasticSearchServer', 'debug');

const elasticSearchClient = new Client({
  node: `${config.ELASTIC_SEARCH_URL}`,
  maxRetries: 3, // Set max retries at client level
  requestTimeout: 60000 // Set request timeout
});

const checkConnection = async (maxRetries = 5, retryDelay = 5000): Promise<void> => {
  let attempt = 0;
  let isConnected = false;

  while (attempt < maxRetries && !isConnected) {
    attempt++;
    try {
      const health: ClusterHealthResponse = await elasticSearchClient.cluster.health({});
      log.info(`GigService Elasticsearch health status - ${health.status}`);
      isConnected = true;
      return;
    } catch (error) {
      log.error(`Connection to Elasticsearch failed (attempt ${attempt}/${maxRetries})`);
      log.log('error', 'GigService checkConnection() method:', error);

      if (attempt < maxRetries) {
        // Exponential backoff with jitter
        const delay = Math.min(retryDelay * Math.pow(2, attempt - 1), 30000); // Cap at 30s
        const jitter = delay * 0.2 * Math.random(); // Add up to 20% jitter
        const totalDelay = delay + jitter;
        
        log.info(`Waiting ${Math.round(totalDelay / 1000)} seconds before next attempt...`);
        await new Promise(resolve => setTimeout(resolve, totalDelay));
      }
    }
  }

  throw new Error(`Failed to connect to Elasticsearch after ${maxRetries} attempts`);
};

async function checkIfIndexExist(indexName: string): Promise<boolean> {
  try {
    return await elasticSearchClient.indices.exists({ index: indexName });
  } catch (error) {
    log.log('error', 'GigService checkIfIndexExist() method error:', error);
    throw error; // Rethrow to let caller handle
  }
}

async function createIndex(indexName: string): Promise<void> {
  try {
    const result: boolean = await checkIfIndexExist(indexName);
    if (result) {
      log.info(`Index "${indexName}" already exists.`);
    } else {
      await elasticSearchClient.indices.create({ index: indexName });
      await elasticSearchClient.indices.refresh({ index: indexName });
      log.info(`Created index ${indexName}`);
    }
  } catch (error) {
    log.error(`An error occurred while creating the index ${indexName}`);
    log.log('error', 'GigService createIndex() method error:', error);
    throw error; // Rethrow to let caller handle
  }
}

const getDocumentCount = async (index: string): Promise<number> => {
  try {
    const result: CountResponse = await elasticSearchClient.count({ index });
    return result.count;
  } catch (error) {
    log.log('error', 'GigService elasticsearch getDocumentCount() method error:', error);
    return 0;
  }
};

const getIndexedData = async (index: string, itemId: string): Promise<ISellerGig> => {
  try {
    const result: GetResponse = await elasticSearchClient.get({ index, id: itemId });
    return result._source as ISellerGig;
  } catch (error) {
    log.log('error', 'GigService elasticsearch getIndexedData() method error:', error);
    return {} as ISellerGig;
  }
};

const addDataToIndex = async (index: string, itemId: string, gigDocument: unknown): Promise<void> => {
  try {
    await elasticSearchClient.index({
      index,
      id: itemId,
      document: gigDocument
    });
  } catch (error) {
    log.log('error', 'GigService elasticsearch addDataToIndex() method error:', error);
    throw error; // Rethrow to let caller handle
  }
};

const updateIndexedData = async (index: string, itemId: string, gigDocument: unknown): Promise<void> => {
  try {
    await elasticSearchClient.update({
      index,
      id: itemId,
      doc: gigDocument
    });
  } catch (error) {
    log.log('error', 'GigService elasticsearch updateIndexedData() method error:', error);
    throw error; // Rethrow to let caller handle
  }
};

const deleteIndexedData = async (index: string, itemId: string): Promise<void> => {
  try {
    await elasticSearchClient.delete({
      index,
      id: itemId
    });
  } catch (error) {
    log.log('error', 'GigService elasticsearch deleteIndexedData() method error:', error);
    throw error; // Rethrow to let caller handle
  }
};

export {
  elasticSearchClient,
  checkConnection,
  createIndex,
  getDocumentCount,
  getIndexedData,
  addDataToIndex,
  updateIndexedData,
  deleteIndexedData
};