import makeWASockets, {
  DisconnectReason,
  useMultiFileAuthState,
  isJidBroadcast,
  isJidNewsletter,
  fetchLatestWaWebVersion,
  makeCacheableSignalKeyStore,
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
    auth: {
      creds: auth.creds,
      keys: makeCacheableSignalKeyStore(auth.keys, logger),
    },
    version,
    logger,
    shouldSyncHistoryMessage: () => false,
    shouldIgnoreJid: (jid) => isJidBroadcast(jid) || isJidNewsletter(jid),
    cachedGroupMetadata: async (jid) => groupCache.get(jid),
  });
  const ctx = { sock, saveCreds, reconnect: () => connect(commandsReady), commandsReady };
  
  sock.ev.process(async (events) => {
    if (events['connection.update']) await handleConnection(ctx, events['connection.update']);
    if (events['creds.update']) await saveCreds();
    if (events['call']) await handleCall(ctx, events('call'));
    if (events['messages.upsert']) await handleMessages(ctx, events['messages.upsert']);
    if (events['groups.update']) {
      for (const group of events['groups.update']) {
        try {
          const metadata = await sock.groupMetadata(group.id);
          groupCache.set(group.id, metadata);
        } catch (err) {
          console.log('Failed to update group cache for group:', group.id);
        }
      }
    }
    if (events['group-participants.update']) {
      const eventid = events['group-participants.update'].id;
      try {
        const metadata = await sock.groupMetadata(eventid);
        groupCache.set(eventid, metadata);
      } catch (err) {
        console.log('Failed to update group participants cache for group:', eventid);
      }
    }
  });
}

export default connect;