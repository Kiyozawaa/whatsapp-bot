import { config } from './../config.js';
import { parseMessage, parseCommand } from './../utils/parser.js';
import { getGroupData, isAdmin } from './../utils/group.js';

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
    await runCommands(ctx, msg, args, cmd, isGroup);
  } catch (err) {
    console.log('Error handling command:', cmd);
    console.log('Error:', err);
  }
}

async function runCommands(ctx, msg, args, cmd, isGroup) {
  //exit early if the command is group only
  if (cmd.groupOnly && !isGroup) return;
  
  //check if admin permissions are required for the command
  if (cmd.adminOnly || cmd.botAdminRequired) {
    if (!isGroup) return;
    const metadata = await getGroupData(ctx, msg.key.remoteJid);
    const participants = metadata?.participants;
    if (!participants) return;
    
    if (cmd.adminOnly && !isAdmin(participants, msg.key.participant)) {
      await ctx.sock.sendMessage(msg.key.remoteJid, { text: 'You are not an admin.' }, { quoted: msg });
      return;
    }
    
    if (cmd.botAdminRequired && !isAdmin(participants, ctx.sock.user?.lid)) {
      await ctx.sock.sendMessage(msg.key.remoteJid, { text: 'I need admin priviledges to perform that action.' }, { quoted: msg });
      return;
    }
    //pass metadata and participants list to avoid refetching
    ctx = { ...ctx, group: { metadata, participants } };
  }
  await cmd.run(ctx, msg, args);
}