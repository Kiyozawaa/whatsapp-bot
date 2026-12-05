export default {
  name: 'groupsubject',
  desc: 'Change the group subject.',
  aliases: ['subject', 'title'],
  async run(ctx, msg, args) {
    const groupJid = msg.key.remoteJid;
    const subject = args.join(' ');
    
    if (!subject) {
      await ctx.sock.sendMessage(groupJid, { text: 'No subject provided.'}, { quoted: msg });
      return;
    }
    
    try {
      await ctx.sock.groupUpdateSubject(msg.key.remoteJid, subject);
    } catch (err) {
      switch(err.message) {
        case 'not-authorized':
          await ctx.sock.sendMessage(groupJid, { text: 'I need admin permissions to perform that action.' }, { quoted: msg });
          break;
        case 'not-acceptable':
          await ctx.sock.sendMessage(groupJid, { text: 'Subject length exceeds limit.\nMax limit: 140' }, { quoted: msg });
          break;
        default:
          console.log('Failed to change description for group:', groupJid);
          console.log(err);
      }
    }
  },
}