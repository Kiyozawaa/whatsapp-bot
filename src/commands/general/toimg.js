import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { Sticker } from 'wa-sticker-formatter';
import { parseMessage } from './../../utils/parser.js';

export default {
  name: 'toimg',
  desc: 'Converts a sticker to an image. Currently supports static images only.',
  aliases: ['ti'],
  usage: 'ti',
  async run(ctx, msg, args) {
    const jid = msg.key.remoteJid;
    const { contentType, quoted, quotedType } = parseMessage(msg);
    
    if (!quoted) {
      return ctx.sock.sendMessage(jid, { text: 'Please tag a sticker before trying to convert it.' }, { quoted: msg });
    }
    
    if (quotedType !== 'stickerMessage') {
      return ctx.sock.sendMessage(jid, { text: 'Mentioned message does not contain a sticker.' }, { quoted: msg });
    }
    
    msg.message = quoted;
    
    try {
      const buffer = await downloadMediaMessage(msg, 'buffer');
      await ctx.sock.sendMessage(jid, { image: buffer }, { quoted: msg });
    } catch (err) {
      console.log(err);
      return ctx.sock.sendMessage(jid, { text: 'Failed to convert that sticker. Please try again.' }, { quoted: msg });
    }
  },
}