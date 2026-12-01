export default {
  name: 'ping',
  desc: 'Checks bot status, latency and uptime.',
  aliases: ['p', 'alive'],
  groupOnly: false,
  adminOnly: false,
  botAdminRequired: false,
  async run(ctx, msg, args) {
    const startTime = Date.now();
    const sentMsg = await ctx.sock.sendMessage(msg.key.remoteJid,
      { text: `Pinging...` },
      { quoted: msg }
    );
    
    const latency = Date.now() - startTime;
    const uptime = Math.floor(process.uptime());
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);
    const formatUptime = `${hours}h ${minutes}m ${seconds}s`;
    
    await ctx.sock.sendMessage(msg.key.remoteJid, {
      text: `🏓Pong!\nLatency: ${latency}ms\nPlatform: ${process.platform}\nUptime: ${formatUptime}`,
      edit: sentMsg.key
    });
  },
};