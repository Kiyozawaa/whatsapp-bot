import { areJidsSameUser, jidDecode, jidNormalizedUser } from '@whiskeysockets/baileys';
import { isAdmin, isSuperAdmin, getParticipants } from './../../utils/group.js';

export default {
  name: 'demote',
  desc: 'Demote a user from admin.',
  aliases: [],
  usage: 'demote @phonenumber',
  groupOnly: true,
  adminOnly: true,
  botAdminRequired: true,
  async run(ctx, msg, args) {
    const groupJid = msg.key.remoteJid;
    const mentions = msg?.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    if (!mentions) {
      await ctx.sock.sendMessage(groupJid, { text: 'Please mention a user to demote.' }, { quoted: msg });
      return;
    }
    
    const target = jidNormalizedUser(mentions?.[0]);
    if (!target) return;
    
    const participants = ctx.group.participants ?? await getParticipants(groupJid);
    if (!participants) return;
    
    if (!isSuperAdmin(participants, msg.key.participant)) {
      await ctx.sock.sendMessage(groupJid, { text: 'Only the group creator can perform this action.' }, { quoted: msg });
      return;
    }
    
    const decoded = jidDecode(target);
    const isSameUser = areJidsSameUser(target, msg.key.participant);
    const isTargetBot = target === jidNormalizedUser(ctx.sock.user?.lid);
    const isTargetAdmin = isAdmin(participants, target);
    
    if (isSameUser || isTargetBot || isTargetAdmin) {
      await ctx.sock.sendMessage(groupJid, { text: 'Cannot demote Self/Bot/Admin.' }, { quoted: msg });
      return;
    }
    
    try {
      const demoted = await ctx.sock.groupParticipantsUpdate(groupJid, [target], 'demote');
      console.log(demoted);
      await ctx.sock.sendMessage(groupJid, { text: `${decoded.user} demoted.`, mentions: [target] }, { quoted: msg });
    } catch (err) {
      console.log('Failed to demote user.', err);
    }
  },
}