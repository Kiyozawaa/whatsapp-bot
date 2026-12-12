import { downloadMediaMessage, getContentType } from '@whiskeysockets/baileys';
import { Sticker } from 'wa-sticker-formatter';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSticker, extractPackAuthor } from './../../utils/utils.js';
import { parseMessage } from './../../utils/parser.js';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const stickerpath = path.join(dirname, '..', '..', '..', 'files');
const randomFile = (extension) => path.join(stickerpath, `${crypto.randomUUID() + extension}`);

export default {
  name: 'sticker',
  desc: 'Make a sticker.',
  aliases: ['s'],
  async run(ctx, msg, args) {
    const jid = msg.key.remoteJid;
    const { content, contentType, quoted, quotedType } = parseMessage(msg);
    const supportedTypes = ['imageMessage', 'videoMessage'];
    const isImage = contentType === 'imageMessage' || quotedType === 'imageMessage';
    const isVideo = contentType === 'videoMessage' || quotedType === 'videoMessage';
    const media = isImage ? randomFile('.png') : randomFile('.mp4');
    const sticker = randomFile('.webp');
    const [pack, author] = extractPackAuthor(args);
    const crop = args.includes('-crop') || args.includes('-c');
    const stretch = args.includes('-stretch') || args.includes('-s');
    const filter = crop
      ? 'crop=min(iw\\,ih):min(iw\\,ih),format=rgba,scale=512:512'
      : `format=rgba,scale=512:512${stretch ? '' : ':force_original_aspect_ratio=decrease'}`;
    const ffmpegargs = [
      '-i', media,
      '-c:v', 'libwebp',
      '-vf', filter,
      sticker
    ];
    
    if (contentType === 'conversation' || (contentType === 'extendedTextMessage' && !quotedType)) {
      return ctx.sock.sendMessage(jid, { text: 'No media provided.' }, { quoted: msg });
    }
    
    if (!isImage && !isVideo) {
      return ctx.sock.sendMessage(jid, { text: 'Unsupported media.' }, { quoted: msg });
    }
    
    if (supportedTypes.includes(quotedType)) {
      msg.message = quoted;
    }
    
    if (isVideo && msg.message.videoMessage.seconds > 10) {
      return ctx.sock.sendMessage(jid, { text: 'The file length exceeds 10 seconds.'}, { quoted: msg });
    }
    
    try {
      const buffer = await downloadMediaMessage(msg, 'buffer', {}, { reuploadRequest: ctx.sock.updateMediaMessage });
      await fs.writeFile(media, buffer);
    } catch (err) {
      return ctx.sock.sendMessage(jid, { text: 'Failed to download media.' }, { quoted: msg });
    }
    
    try {
      if (!fs.access(media)) {
        return ctx.sock.sendMessage(jid, { text: 'Failed to read media file.' }, { quoted: msg });
      }
      await createSticker(ffmpegargs);
      
      if (!fs.access(sticker)) {
        return ctx.sock.sendMessage(jid, { text: 'Failed to create sticker.' }, { quoted: msg });
      }
      const stickerObj = new Sticker(sticker, {
        pack: pack,
        author: author
      });
      await ctx.sock.sendMessage(jid, { sticker: await stickerObj.toBuffer() }, { quoted: msg });
    } catch (err) {
      console.log('Error sending sticker:', err);
    } finally {
      for (const file of [media, sticker]) {
        try {
          await fs.unlink(file);
        } catch (err) {
          console.error('Failed to delete files:', err);
        }
      }
    }
  },
}