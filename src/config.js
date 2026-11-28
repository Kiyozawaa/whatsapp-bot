export const config = {
  number: process.env.NUMBER,
  authFolder: process.env.AUTH_FOLDER || 'auth',
  logLevel: process.env.LOG_LEVEL || 'warn',
  prefix: '!',
};