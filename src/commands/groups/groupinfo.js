export default {
  name: 'groupinfo',
  desc: 'Check this group\'s info like members count, owner, creation date etc.',
  aliases: ['gi'],
  isGroupOnly: true,
  isAdminOnly: false,
  botAdminRequired: false,
  async run(ctx, msg, args, metadata) {
    const { subject, subjectOwner, desc } = metadata;
    const owner = subjectOwner.slice(0, subjectOwner.indexOf('@lid'));
    const members = metadata.participants.map(m => m.id);
    
    await ctx.sock.sendMessage(msg.key.remoteJid,
      {
        text: `Group Name: ${subject}\nCreator: @${owner}\nDescription: ${desc}\nMembers: ${members.length}`,
        mentions: [subjectOwner]
      },
      { quoted: msg }
    );
  },
}