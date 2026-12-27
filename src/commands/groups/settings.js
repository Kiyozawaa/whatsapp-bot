export default {
  name: 'settings',
  desc: 'Update the group settings.',
  aliases: [],
  parameters: 'locked, unlocked, annnouncement, not_announcement',
  usage: 'settings locked',
  adminOnly: true,
  botAdminRequired: true,
  async run(ctx, msg, args) {
    const groupJid = msg.key.remoteJid;
    const setting = args?.[0];
    
    if (!setting) {
      return ctx.sock.sendMessage(groupJid, { text: 'No argument provided.\nArguments: locked, unlocked, annnouncement, not_announcement' }, { quoted: msg });
    }
    
    try {
      return ctx.sock.groupSettingUpdate(groupJid, setting);
    } catch (err) {
      console.log(err);
    }
  },
}