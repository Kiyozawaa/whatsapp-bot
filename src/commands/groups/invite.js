export default {
  name: 'invite',
  desc: 'Get the group invite link.',
  aliases: ['inv'],
  usage: 'invite',
  groupOnly: true,
  botAdminRequired: true,
  async run(ctx, msg, args) {
    const code = await ctx.sock.groupInviteCode(msg.key.remoteJid);
    const link = 'https://chat.whatsapp.com/' + code;
    
    try {
      return ctx.sock.sendMessage(msg.key.remoteJid, { text: link }, { quoted: msg });
    } catch (err) {
      console.log('Failed to send group link:', err);
    }
  },
}