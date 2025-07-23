import { Client } from '@elastic/elasticsearch';
import { ClusterHealthResponse, GetResponse } from '@elastic/elasticsearch/lib/api/types';
import { config } from '@auth/config';
import { ISellerGig, winstonLogger } from '@engjellm2000/lib';
import { Logger } from 'winston';

const log: Logger = winstonLogger(`${config.ELASTIC_SEARCH_URL}`, 'authElasticSearchServer', 'debug');

// Configure client with proper TypeScript types
const elasticSearchClient = new Client({
  node: `${config.ELASTIC_SEARCH_URL}`,
  maxRetries: 5,
  requestTimeout: 5000, // 5 seconds
  pingTimeout: 3000    // 3 seconds  // Correct property name for compression
});

// Connection state tracking
let isConnected = false;
let connectionAttempts = 0;
const MAX_CONNECTION_ATTEMPTS = 10;
const INITIAL_RETRY_DELAY = 1000; // 1 second
const MAX_RETRY_DELAY = 30000;    // 30 seconds

async function checkConnection(): Promise<void> {
  if (isConnected) return;

  let currentDelay = INITIAL_RETRY_DELAY;
  connectionAttempts = 0;

  while (!isConnected && connectionAttempts < MAX_CONNECTION_ATTEMPTS) {
    connectionAttempts++;
    log.info(`AuthService connecting to ElasticSearch (attempt ${connectionAttempts})...`);

    try {
      const health: ClusterHealthResponse = await elasticSearchClient.cluster.health({
        timeout: '3s' // Short timeout for health check
      });
      
      log.info(`AuthService Elasticsearch health status - ${health.status}`);
      isConnected = true;
      return;
    } catch (error) {
      const err = error as Error;
      log.error(`Connection to Elasticsearch failed (attempt ${connectionAttempts}): ${err.message}`);
      
      if (connectionAttempts >= MAX_CONNECTION_ATTEMPTS) {
        throw new Error(`Failed to connect to Elasticsearch after ${MAX_CONNECTION_ATTEMPTS} attempts`);
      }

      // Exponential backoff with jitter
      currentDelay = Math.min(
        currentDelay * 2 + Math.random() * 1000,
        MAX_RETRY_DELAY
      );

      await new Promise(resolve => setTimeout(resolve, currentDelay));
    }
  }
}

async function checkIfIndexExist(indexName: string): Promise<boolean> {
  if (!isConnected) await checkConnection();
  
  try {
    return await elasticSearchClient.indices.exists({ 
      index: indexName,
      ignore_unavailable: false
    });
  } catch (error) {
    const err = error as Error;
    log.error(`Error checking if index exists: ${indexName}`, err);
    throw err;
  }
}

async function createIndex(indexName: string): Promise<void> {
  if (!isConnected) await checkConnection();

  try {
    const exists = await checkIfIndexExist(indexName);
    if (exists) {
      log.info(`Index "${indexName}" already exists.`);
      return;
    }

    await elasticSearchClient.indices.create({ 
      index: indexName,
      wait_for_active_shards: 1 // Correct type - number instead of string
    });
    
    await elasticSearchClient.indices.refresh({ index: indexName });
    log.info(`Successfully created index ${indexName}`);
  } catch (error) {
    const err = error as Error;
    log.error(`Failed to create index ${indexName}:`, err);
    throw err;
  }
}

async function getDocumentById(index: string, gigId: string): Promise<ISellerGig> {
  if (!isConnected) await checkConnection();

  try {
    const result: GetResponse = await elasticSearchClient.get({
      index,
      id: gigId,
      _source_includes: ['*'] // Explicitly request all fields
    });
    
    if (!result.found) {
      log.warn(`Document ${gigId} not found in index ${index}`);
      return {} as ISellerGig;
    }
    
    return result._source as ISellerGig;
  } catch (error) {
    if ((error as any).meta?.body?.found === false) {
      log.warn(`Document ${gigId} not found in index ${index}`);
      return {} as ISellerGig;
    }
    
    const err = error as Error;
    log.error(`Error retrieving document ${gigId} from index ${index}:`, err);
    throw err;
  }
}

// Graceful shutdown handler
async function closeConnection(): Promise<void> {
  try {
    if (isConnected) {
      await elasticSearchClient.close();
      isConnected = false;
      log.info('Elasticsearch connection closed gracefully');
    }
  } catch (error) {
    const err = error as Error;
    log.error('Error closing Elasticsearch connection:', err);
  }
}

// Set up graceful shutdown
process.on('SIGTERM', closeConnection);
process.on('SIGINT', closeConnection);

export { 
  elasticSearchClient, 
  checkConnection, 
  createIndex, 
  getDocumentById,
  closeConnection
};