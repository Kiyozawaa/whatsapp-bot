import { jidDecode, areJidsSameUser, jidNormalizedUser } from '@whiskeysockets/baileys';
import { getParticipants, isAdmin } from './../../utils/group.js';

export default {
  name: 'remove',
  desc: 'Removes a user from the group.',
  aliases: ['kick', 'ban'],
  groupOnly: true,
  adminOnly: true,
  botAdminRequired: true,
  async run(ctx, msg, args) {
    const groupJid = msg.key.remoteJid;
    const mentions = msg?.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    if (!mentions) {
      await ctx.sock.sendMessage(groupJid, { text: 'Please mention a user to remove.' }, { quoted: msg });
      return;
    }
    
    const target = jidNormalizedUser(mentions?.[0]);
    if (!target) return;
    
    const participants = ctx.group.participants ?? await getParticipants(groupJid);
    if (!participants) return;
    
    const decoded = jidDecode(target);
    const isSameUser = areJidsSameUser(target, msg.key.participant);
    const isTargetBot = target === jidNormalizedUser(ctx.sock.user?.lid);
    const isTargetAdmin = isAdmin(participants, target);
    
    if (isSameUser || isTargetBot || isTargetAdmin) {
      await ctx.sock.sendMessage(groupJid, { text: 'Cannot kick Self/Bot/Admin.' }, { quoted: msg });
      return;
    }
    
    try {
      await ctx.sock.groupParticipantsUpdate(groupJid, [target], 'remove');
      await ctx.sock.sendMessage(groupJid, { text: `@${decoded.user} removed.`, mentions: [target] }, { quoted: msg });
    } catch (err) {
      console.log('Failed to remove user:', err);
    }
  },
}