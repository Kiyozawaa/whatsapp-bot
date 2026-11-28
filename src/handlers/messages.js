export async function handleMessages(ctx, event) {
  const { messages, type } = event;
  if (type !== 'notify') return;
  
  for (const msg of messages) {
    await processMsg(ctx, msg);
  }
}

async function processMsg(ctx, msg) {
  if (msg.key.fromMe) return;
  const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text;
  
  try {
    if (!text) return;
    await ctx.sock.sendMessage(msg.key.remoteJid, { text: 'Hi' });
  } catch (err) {
    console.log('Error handling msg id:', msg.key.id, err);
  }
}