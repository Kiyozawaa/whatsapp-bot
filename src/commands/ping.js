export default {
  name: 'ping',
  desc: 'Returns a pong.',
  aliases: ['p'],
  async run(ctx, msg, args) {
    await ctx.sock.sendMessage(msg.key.remoteJid, { text: 'Pong!' });
  },
};