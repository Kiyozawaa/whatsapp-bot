export default {
  name: 'groupdesc',
  desc: 'Change the group subject.',
  aliases: ['desc'],
  usage: 'desc READ THE RULES',
  async run(ctx, msg, args) {
    const groupJid = msg.key.remoteJid;
    const description = args.join(' ');
    
    if (!description) {
      return ctx.sock.sendMessage(groupJid, { text: 'No description provided.'}, { quoted: msg });
    }
    
    try {
      await ctx.sock.groupUpdateDescription(msg.key.remoteJid, description);
    } catch (err) {
      switch(err.message) {
        case 'not-authorized':
          return ctx.sock.sendMessage(groupJid, { text: 'I need admin permissions to perform that action.' }, { quoted: msg });
          break;
        case 'not-acceptable':
          return ctx.sock.sendMessage(groupJid, { text: 'Description length exceeds limit.\nMax limit: 2048' }, { quoted: msg });
          break;
        default:
          console.log('Failed to change description for group:', groupJid);
          console.log(err);
      }
    }
  },
}