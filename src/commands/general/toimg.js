import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { parseMessage } from './../../utils/parser.js';
import { generateRandomFile, processMedia, removeFiles } from './../../utils/stickers.js';
import fs from 'node:fs/promises';

export default {
  name: 'toimg',
  desc: 'Converts a sticker to an image/video.',
  aliases: ['ti'],
  usage: 'ti',
  async run(ctx, msg, args) {
    const jid = msg.key.remoteJid;
    const { contentType, quoted, quotedType } = parseMessage(msg);
    const isAnimated = quoted?.stickerMessage?.isAnimated;
    const webp = generateRandomFile('.webp');
    const video = generateRandomFile('.mp4');
    const videoArgs = [
      '-i', webp,
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-movflags', '+faststart',
      video
    ];
    
    if (!quoted) {
      return ctx.sock.sendMessage(jid, { text: 'Please tag a sticker before trying to convert it.' }, { quoted: msg });
    }
    if (quotedType !== 'stickerMessage') {
      return ctx.sock.sendMessage(jid, { text: 'Mentioned message does not contain a sticker.' }, { quoted: msg });
    }
    
    msg.message = quoted;
    
    try {
      const buffer = await downloadMediaMessage(msg, 'buffer');
      if (isAnimated) {
        await fs.writeFile(webp, buffer);
        await processMedia(videoArgs);
        return ctx.sock.sendMessage(jid, { video: { url: video } }, { quoted: msg });
      } else {
        return ctx.sock.sendMessage(jid, { image: buffer }, { quoted: msg });
      }
    } catch (err) {
      console.log(err);
      return ctx.sock.sendMessage(jid, { text: 'Failed to convert that sticker. Please try again.' }, { quoted: msg });
    } finally {
      await removeFiles([webp, video]);
    }
  },
}
