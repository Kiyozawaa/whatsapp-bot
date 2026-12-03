import cache from './../cache.js';
import { jidNormalizedUser } from '@whiskeysockets/baileys';

export async function getGroupData(ctx, jid) {
  if (!ctx || !jid) return null;
  
  let metadata = cache.get(jid);
  
  if (!metadata) {
    try {
      metadata = await ctx.sock.groupMetadata(jid);
      cache.set(jid, metadata);
    } catch (err) {
      console.log('Error retrieving group data:', jid);
      return null;
    }
  }
  return metadata;
}

export async function getParticipants(ctx, jid) {
    const metadata = await getGroupData(ctx, jid);
    return metadata?.participants ?? null;
}

export function isAdmin(participants, jid) {
  if (!participants || !jid) return false;
  
  const user = jidNormalizedUser(jid);
  
  for (const participant of participants) {
    const participantid = jidNormalizedUser(participant.id)
    if (participantid === user) {
      if (participant.admin === 'superadmin' || participant.admin === 'admin') return true;
    }
  }
  return false;
}

export function isSuperAdmin(participants, jid) {
  if (!participants || !jid) return false;
  
  const user = jidNormalizedUser(jid);
  
  for (const participant of participants) {
    if (jidNormalizedUser(participant.id) === user) {
      if (participant.admin === 'superadmin') return true;
    }
  }
  return false;
}

export function isMember(participants, jid) {
  if (!participants || !jid) return false;
  
  const user = jidNormalizedUser(jid);
  for (const participant of participants) {
    if (jidNormalizedUser(participant.phoneNumber) === user) return true;
  }
  return false;
}