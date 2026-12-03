import { getParticipants, isMember } from './../../utils/group.js';

export default {
  name: 'add',
  desc: 'Add a member to the group.',
  aliases: [],
  groupOnly: true,
  adminOnly: true,
  botAdminRequired: true,
  async run(ctx, msg, args) {
    const groupJid = msg.key.remoteJid;
    const number = args.join('').trim();
    if (!number) {
      await ctx.sock.sendMessage(groupJid, { text: 'Please provide a number with a country code.' }, { quoted: msg });
      return;
    }
    
    const [result] = await ctx.sock.onWhatsApp(number);
    const target = result?.jid;
    if (!target) {
      await ctx.sock.sendMessage(groupJid, { text: 'The given number is either wrong or the user does not exist.' }, { quoted: msg });
      return;
    }
    
    const participants = ctx.group.participants ?? await getParticipants(ctx, groupJid);
    if (!participants) return;
    
    if (isMember(participants, target)) {
      await ctx.sock.sendMessage(groupJid, { text: `Given number is already in the group.` }, { quoted: msg });
      return;
    }
    
    try {
      const added = await ctx.sock.groupParticipantsUpdate(groupJid, [target], 'add');
      console.log(added);
      await ctx.sock.sendMessage(groupJid, { text: `${number} added to the group.` }, { quoted: msg });
    } catch (err) {
      console.log('Failed to add that user:', err);
    }
  },
}