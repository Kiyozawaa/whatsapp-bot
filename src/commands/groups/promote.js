import { areJidsSameUser, jidDecode, jidNormalizedUser } from '@whiskeysockets/baileys';
import { isAdmin, getParticipants } from './../../utils/group.js';

export default {
  name: 'promote',
  desc: 'Promote a user to admin.',
  aliases: [],
  groupOnly: true,
  adminOnly: true,
  botAdminRequired: true,
  async run(ctx, msg, args) {
    const groupJid = msg.key.remoteJid;
    const mentions = msg?.message?.extendedTextMessage?.contextInfo?.mentionedJid;
    if (!mentions) {
      await ctx.sock.sendMessage(groupJid, { text: 'Please mention a user to promote.' }, { quoted: msg });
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
      await ctx.sock.sendMessage(groupJid, { text: 'Cannot promote Self/Bot/Admin.' }, { quoted: msg });
      return;
    }
    
    try {
      const promoted = await ctx.sock.groupParticipantsUpdate(groupJid, [target], 'promote');
      console.log(promoted);
      await ctx.sock.sendMessage(groupJid, { text: `@${decoded.user} promoted.`, mentions: [target] }, { quoted: msg });
    } catch (err) {
      console.log('Failed to promote user.', err);
    }
  },
}