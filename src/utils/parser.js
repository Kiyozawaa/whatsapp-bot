import { getContentType, isJidGroup, normalizeMessageContent } from '@whiskeysockets/baileys';
import { config } from './../config.js';

export function parseMessage(msg) {
  if (!msg || !msg.message) return null;
  
  const content = normalizeMessageContent(msg.message);
  const contentType = getContentType(content);
  const contextInfo = content?.[contentType]?.contextInfo;
  const quoted = normalizeMessageContent(contextInfo?.quotedMessage);
  const quotedType = getContentType(quoted);
  const text = content?.conversation ?? content?.extendedTextMessage?.text ?? content?.[contentType]?.caption;
  const from = msg.key.remoteJid;
  const sender = msg.pushName;
  const isGroup = isJidGroup(from);
  
  return { content, contentType, quoted, quotedType, text, from, sender, isGroup, msg };
}

export function parseCommand(text) {
  if (!text) return null;
  
  const [first, ...args] = text.trim().split(/\s+/);
  if (!first.startsWith(config.prefix)) return null;
  
  const name = first.slice(config.prefix.length).toLowerCase();
  if (!name) return null;
  
  return { name, args };
}