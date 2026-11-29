import { getContentType, isJidGroup, normalizeMessageContent } from '@whiskeysockets/baileys';
import { config } from './../config.js';

export function parseMessage(msg) {
  if (!msg || !msg.message || msg.key.fromMe) return null;
  
  const normalizedMsg = normalizeMessageContent(msg.message);
  const contentType = getContentType(normalizedMsg);
  const text = normalizedMsg?.conversation ?? normalizedMsg?.extendedTextMessage?.text ?? normalizedMsg?.[contentType]?.caption;
  const from = msg.key.remoteJid;
  const sender = msg.pushName;
  const isGroup = isJidGroup(from);
  
  return { contentType, text, from, sender, isGroup, msg };
}

export function parseCommand(text) {
  if (!text) return null;
  
  const [first, ...args] = text.trim().split(/\s+/);
  if (!first.startsWith(config.prefix)) return null;
  
  const name = first.slice(config.prefix.length).toLowerCase();
  if (!name) return null;
  
  return { name, args };
}