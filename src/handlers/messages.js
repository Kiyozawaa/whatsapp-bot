import { config } from './../config.js';

export async function handleMessages(ctx, event) {
  const { messages, type } = event;
  if (type !== 'notify') return;
  
  for (const msg of messages) {
    await processMsg(ctx, msg);
  }
}

async function processMsg(ctx, msg) {
  if (msg.key.fromMe) return;
  const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
  if (!text) return;
  const args = text.trim().split(/\s+/);
  if (!args[0].startsWith(config.prefix)) return;
  
  const name = args.shift().slice(config.prefix.length).toLowerCase();
  const cmd = ctx.cmds.get(name);
  if (!cmd) return;
  
  try {
    await cmd.run(ctx, msg, args);
  } catch (err) {
    console.log('Error handling msg id:', msg.key.id, err);
  }
}