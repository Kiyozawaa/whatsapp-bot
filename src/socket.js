import makeWASockets, {
  DisconnectReason,
  useMultiFileAuthState,
  isJidBroadcast,
  isJidNewsletter,
  fetchLatestWaWebVersion,
} from '@whiskeysockets/baileys';
import P from 'pino';
import NodeCache from '@cacheable/node-cache';
import { setTimeout } from 'timers/promises';
import { config } from './config.js';
import { handleConnection } from './handlers/connection.js';
import { handleCall } from './handlers/call.js';
import { handleMessages } from './handlers/messages.js';

const logger = P({ level: config.logLevel });
const groupCache = new NodeCache({ stdTTL: 5 * 60, useClones: false });

async function connect(commandsReady) {
  const { state: auth, saveCreds } = await useMultiFileAuthState(config.authFolder);
  const { version } = await fetchLatestWaWebVersion();
  
  const sock = makeWASockets({
    auth,
    version,
    logger,
    shouldSyncHistoryMessage: () => false,
    shouldIgnoreJid: (jid) => isJidBroadcast(jid) || isJidNewsletter(jid),
    cachedGroupMetadata: async (jid) => groupCache.get(jid)
  });
  const ctx = { sock, saveCreds, reconnect: () => connect(commandsReady), commandsReady };
  
  sock.ev.process(async (events) => {
    if (events['connection.update']) await handleConnection(ctx, events['connection.update']);
    if (events['creds.update']) await saveCreds();
    if (events['call']) await handleCall(ctx, events('call'));
    if (events['messages.upsert']) await handleMessages(ctx, events['messages.upsert']);
    if (events['groups.update']) {
      const eventid = events['groups.update'].id
      const metadata = await sock.groupMetadata(eventid);
      groupCache.set(eventid, metadata);
    }
    if (events['group-participants.update']) {
      const eventid = events['group-participants.update'].id;
      const metadata = await sock.groupMetadata(eventid);
      groupCache.set(eventid, metadata);
    }
  });
}

export default connect;