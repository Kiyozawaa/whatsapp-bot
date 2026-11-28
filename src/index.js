import connect from './socket.js';
import loadCommands from './utils/commandLoader.js';

const cmds = await loadCommands();
connect(cmds).catch((err) => {
  console.log('Fatal:', err);
  process.exit(1);
});