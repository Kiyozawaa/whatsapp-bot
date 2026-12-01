import connect from './socket.js';
import loadCommands from './handlers/commandLoader.js';

const commandsReady = loadCommands();
commandsReady.catch((err) => {
  console.log('Failed to load commands:', err);
});

connect(commandsReady).catch((err) => {
  console.log('Fatal:', err);
  process.exit(1);
});