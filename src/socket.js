import makeWASockets, {
  DisconnectReason,
  useMultiFileAuthState,
  isJidBroadcast,
  isJidNewsletter,
} from '@whiskeysockets/baileys';
import P from 'pino';
import { setTimeout } from 'timers/promises';
import { config } from './config.js';
import { handleConnection } from './handlers/connection.js';
import { handleCall } from './handlers/call.js';
import { handleMessages } from './handlers/messages.js';

const logger = P({ level: process.env.LOG_LEVEL || 'silent' });

async function connect() {
  const { state: auth, saveCreds } = await useMultiFileAuthState(config.authFolder);
  const sock = makeWASockets({
    auth,
    logger,
    shouldSyncHistoryMessage: () => false,
    shouldIgnoreJid: (jid) => isJidBroadcast(jid) || isJidNewsletter(jid),
  });
  const ctx = { sock, saveCreds, reconnect: connect };
  
  sock.ev.process(async (events) => {
    if (events['connection.update']) await handleConnection(ctx, events['connection.update']);
    if (events['creds.update']) await saveCreds();
    if (events['call']) await handleCall(ctx, events('call'));
    if (events['messages.upsert']) await handleMessages(ctx, events['messages.upsert']);
  });
}

export default connect;