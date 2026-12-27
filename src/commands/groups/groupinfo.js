import { getGroupData } from './../../utils/group.js';

export default {
  name: 'groupinfo',
  desc: 'Check this group\'s info like members count, owner, creation date etc.',
  aliases: ['gi'],
  usage: 'groupinfo',
  groupOnly: true,
  async run(ctx, msg, args) {
    const groupData = await getGroupData(ctx, msg.key.remoteJid);
    if (!groupData) return;
    
    const { subject, owner, desc: description, creation } = groupData;
    const ownerid = owner.slice(0, owner.indexOf('@'));
    const members = groupData.participants.length;
    const createdAt = new Date(creation * 1000);
    const reply = [
      `🏷️ Group name: ${subject}`,
      `👑 Owner: @${ownerid || ''}`,
      `📃 Description: ${description || ''}`,
      `👥 Members Count: ${members}`,
      `⏳ Created at: ${createdAt.toLocaleString()}`,
      ];
    await ctx.sock.sendMessage(msg.key.remoteJid,
      {
        text: reply.join('\n'),
        mentions: [owner]
      },
      { quoted: msg }
    );
  },
}