import { SynapseOneClient } from '@synapseone/sdk';
import { env } from './env.js';

if (!env.SYNAPSEONE_API_KEY && env.NODE_ENV !== 'test') {
  // The client can be constructed during local development; remote calls require a key.
}

export const synapse = new SynapseOneClient({
  baseUrl: env.SYNAPSEONE_BASE_URL,
  apiKey: env.SYNAPSEONE_API_KEY,
  timeoutMs: 15000,
  maxAttempts: 3
});

export const natureDb = synapse.base.database(env.SYNAPSEONE_BASE_DB);
export const ocsBucket = env.SYNAPSEONE_OCS_BUCKET;
