import connect from './socket.js';

connect().catch((err) => {
  console.log('Fatal:', err);
  process.exit(1);
});