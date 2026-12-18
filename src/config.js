export const config = {
  number: Number(process.env.NUMBER),
  authFolder: process.env.AUTH_FOLDER || 'auth',
  logLevel: process.env.LOG_LEVEL || 'warn',
  prefix: '!',
  maxRetries: 5,
  mongoUri: process.env.DB_URI,
  dbName: process.env.DB_NAME || 'auth',
  session: process.env.DB_SESSION || 'default',
};