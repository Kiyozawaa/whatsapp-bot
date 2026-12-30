import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { parseMessage } from './../../utils/parser.js';
import { 
  addStickerMetadata,
  extractPackAuthor,
} from './../../utils/stickers.js';

export default {
  name: 'steal',
  desc: 'Steal a sticker with custom pack and author name. Audio not supported.',
  aliases: ['st'],
  parameters: '-pack || -p, -author || -a',
  usage: 'steal -p My Stickers -a Vegito',
  async run(ctx, msg, args) {
    const jid = msg.key.remoteJid;
    const { contentType, quoted, quotedType } = parseMessage(msg);
    const [pack, author] = extractPackAuthor(args);
    
    if (!quoted) {
      return ctx.sock.sendMessage(jid, { text: 'Please tag a sticker before trying to steal it.' }, { quoted: msg });
    }
    
    if (quotedType !== 'stickerMessage') {
      return ctx.sock.sendMessage(jid, { text: 'Mentioned message does not contain a sticker.' }, { quoted: msg });
    }
    
    msg.message = quoted;
    try {
      const buffer = await downloadMediaMessage(msg, 'buffer');
      const stickerObj = await addStickerMetadata(buffer, pack, author);
      await ctx.sock.sendMessage(jid, { sticker: await Buffer.from(stickerObj) }, { quoted: msg });
    } catch (err) {
      return ctx.sock.sendMessage(jid, { text: 'Failed to steal sticker. Please try again.' }, { quoted: msg });
    }
  }
}