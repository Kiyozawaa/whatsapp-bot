import { config } from './../config.js';

export function parseMessage(msg) {
  if (!msg || msg.key.fromMe) return null;

  const text = msg.message?.conversation ?? msg.message?.extendedTextMessage?.text;
  const from = msg.key.remoteJid;
  const sender = msg.pushName;
  
  return { text, from, sender };
}

export function parseCommand(text) {
  if (!text) return null;
  
  const [first, ...args] = text.trim().split(/\s+/);
  if (!first.startsWith(config.prefix)) return null;
  
  const name = first.slice(config.prefix.length).toLowerCase();
  if (!name) return null;
  
  return { name, args };
}