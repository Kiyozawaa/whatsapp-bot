import { MongoClient } from 'mongodb';
import { config } from './../config.js';

if (!config.mongoUri) {
  console.log('Mongo_URI is not set.');
  process.exit(1);
}

const client = new MongoClient(config.mongoUri);
await client.connect();

export const db = client.db(config.dbName);

const close = async () => {
  await client.close();
  process.exit(0);
}

process.on('SIGINT', close);
process.on('SIGTERM', close);

