export default {
  name: 'groupdesc',
  desc: 'Change the group subject.',
  aliases: ['desc'],
  async run(ctx, msg, args) {
    const groupJid = msg.key.remoteJid;
    const description = args.join(' ');
    
    if (!description) {
      await ctx.sock.sendMessage(groupJid, { text: 'No description provided.'}, { quoted: msg });
      return;
    }
    
    try {
      await ctx.sock.groupUpdateDescription(msg.key.remoteJid, description);
    } catch (err) {
      switch(err.message) {
        case 'not-authorized':
          await ctx.sock.sendMessage(groupJid, { text: 'I need admin permissions to perform that action.' }, { quoted: msg });
          break;
        case 'not-acceptable':
          await ctx.sock.sendMessage(groupJid, { text: 'Description length exceeds limit.\nMax limit: 2048' }, { quoted: msg });
          break;
        default:
          console.log('Failed to change description for group:', groupJid);
          console.log(err);
      }
    }
  },
}