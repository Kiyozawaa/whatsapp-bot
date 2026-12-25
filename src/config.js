export const config = {
  number: Number(process.env.NUMBER),
  logLevel: process.env.LOG_LEVEL || 'warn',
  prefix: process.env.BOT_PREFIX || '!',
  maxRetries: 5,
  mongoUri: process.env.DB_URI,
  dbName: process.env.DB_NAME || 'auth',
  session: process.env.DB_SESSION || 'default',
};