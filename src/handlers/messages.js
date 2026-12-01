import { config } from './../config.js';
import { parseMessage, parseCommand } from './../utils/parser.js';

export async function handleMessages(ctx, event) {
  const { messages, type } = event;
  if (type !== 'notify') return;
  
  for (const msg of messages) {
    try {
      await processMsg(ctx, msg);
    } catch (err) {
      console.log('Error handling msg:', msg.key.remoteJid);
      console.log('Error:', error.message);
    }
  }
}

async function processMsg(ctx, msg) {
  if (msg.key.fromMe) return;
  
  const { text, isGroup } = parseMessage(msg);
  if (!text) return;
  
  const command = parseCommand(text);
  if (!command) return;
  
  const { name, args } = command;
  const commands = await ctx.commandsReady;
  const cmd = commands.get(name);
  if (!cmd) return;
  
  try {
    if (cmd.isGroupOnly) {
      if (!isGroup) return;
      await runGroupCommand(ctx, msg, args, cmd);
    } else {
      await cmd.run(ctx, msg, args);
    }
  } catch (err) {
    console.log('Error handling command:', cmd);
    console.log('Error:', err);
  }
}

async function runGroupCommand(ctx, msg, args, cmd) {
  const metadata = await ctx.sock.groupMetadata(msg.key.remoteJid);
  await cmd.run(ctx, msg, args, metadata);
}