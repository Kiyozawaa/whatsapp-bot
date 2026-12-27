export default {
  name: 'groupsubject',
  desc: 'Change the group subject.',
  aliases: ['subject', 'title'],
  usage: 'subject New Title',
  async run(ctx, msg, args) {
    const groupJid = msg.key.remoteJid;
    const subject = args.join(' ');
    
    if (!subject) {
      return ctx.sock.sendMessage(groupJid, { text: 'No subject provided.'}, { quoted: msg });
    }
    
    try {
      await ctx.sock.groupUpdateSubject(msg.key.remoteJid, subject);
    } catch (err) {
      switch(err.message) {
        case 'not-authorized':
          return ctx.sock.sendMessage(groupJid, { text: 'I need admin permissions to perform that action.' }, { quoted: msg });
          break;
        case 'not-acceptable':
          return ctx.sock.sendMessage(groupJid, { text: 'Subject length exceeds limit.\nMax limit: 140' }, { quoted: msg });
          break;
        default:
          console.log('Failed to change subject for group:', groupJid);
          console.log(err);
      }
    }
  },
}