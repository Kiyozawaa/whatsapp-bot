import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { Sticker } from 'wa-sticker-formatter';
import { parseMessage } from './../../utils/parser.js';
import { extractPackAuthor } from './../../utils/stickers.js';

export default {
  name: 'steal',
  desc: 'Steal a sticker with custom pack and author name. Non-audio stickers only.',
  aliases: ['st'],
  parameters: '-pack || -p, -author || -a',
  usage: 'steal -p My Stickers -a Vegito',
  async run(ctx, msg, args) {
    const jid = msg.key.remoteJid;
    const { contentType, quoted, quotedType } = parseMessage(msg);
    
    if (!quoted) {
      return ctx.sock.sendMessage(jid, { text: 'Please tag a sticker before trying to steal it.' }, { quoted: msg });
    }
    
    if (quotedType !== 'stickerMessage') {
      return ctx.sock.sendMessage(jid, { text: 'Mentioned message does not contain a sticker.' }, { quoted: msg });
    }
    
    msg.message = quoted;
    const [pack, author] = extractPackAuthor(args);
    try {
      const buffer = await downloadMediaMessage(msg, 'buffer');
      const stickerObj = new Sticker(buffer, {
        pack,
        author
      });
      await ctx.sock.sendMessage(jid, { sticker: await stickerObj.toBuffer() }, { quoted: msg });
    } catch (err) {
      return ctx.sock.sendMessage(jid, { text: 'Failed to steal that sticker. Please try again.' }, { quoted: msg });
    }
  }
}