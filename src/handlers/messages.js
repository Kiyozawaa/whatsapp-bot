import { config } from './../config.js';
import { parseMessage, parseCommand } from './../utils/parser.js';

export async function handleMessages(ctx, event) {
  const { messages, type } = event;
  if (type !== 'notify') return;
  
  for (const msg of messages) {
    await processMsg(ctx, msg);
  }
}

async function processMsg(ctx, msg) {
  if (msg.key.fromMe) return;
  console.log(msg) //remove this before commit
  const { text } = parseMessage(msg);
  if (!text) return;
  
  const command = parseCommand(text);
  if (!command) return;
  
  const { name, args } = command;
  const cmd = ctx.cmds.get(name);
  if (!cmd) return;
  
  try {
    await cmd.run(ctx, msg, args);
  } catch (err) {
    console.log('Error handling msg:', msg.key.id, err);
    console.log('Command:', cmd);
  }
}