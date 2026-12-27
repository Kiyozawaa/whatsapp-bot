import { downloadMediaMessage, getContentType } from '@whiskeysockets/baileys';
import fs from 'node:fs/promises';
import { addStickerMetadata, processMedia, extractFps, extractQuality, extractPackAuthor, generateRandomFile, removeFiles } from './../../utils/stickers.js';
import { parseMessage } from './../../utils/parser.js';

export default {
  name: 'sticker',
  desc: 'Make a sticker.',
  aliases: ['s'],
  parameters: '-author || -a, -pack || -p, -crop || -c, -stretch || -s, -quality || -q, -fps',
  usage: 'as -p My Stickers -a Vegito',
  async run(ctx, msg, args) {
    const jid = msg.key.remoteJid;
    const { content, contentType, quoted, quotedType } = parseMessage(msg);
    const supportedTypes = ['imageMessage', 'videoMessage'];
    const isImage = contentType === 'imageMessage' || quotedType === 'imageMessage';
    const isVideo = contentType === 'videoMessage' || quotedType === 'videoMessage';
    const media = isImage ? generateRandomFile('.png') : generateRandomFile('.mp4');
    const sticker = generateRandomFile('.webp');
    const [pack, author] = extractPackAuthor(args);
    const crop = args.some(arg => ['-crop', '-c'].includes(arg));
    const stretch = args.some(arg => ['-stretch', '-s'].includes(arg));
    const fps = extractFps(args);
    const quality = extractQuality(args);
    const filter = [
      isVideo ? fps : null,
      crop ? 'crop=min(iw\\,ih):min(iw\\,ih)' : null,
      'format=rgba',
      `scale=512:512${stretch ? '' : ':force_original_aspect_ratio=decrease'}`
    ].filter(Boolean).join(',');
    const ffmpegargs = [
      '-i', media,
      '-c:v', 'libwebp',
      '-quality', quality,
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
      await processMedia(ffmpegargs);
      if (!fs.access(sticker)) {
        return ctx.sock.sendMessage(jid, { text: 'Failed to create sticker.' }, { quoted: msg });
      }
      const stickerBuffer = await addStickerMetadata(await fs.readFile(sticker), pack, author);
      return ctx.sock.sendMessage(jid, { sticker: Buffer.from(stickerBuffer) }, { quoted: msg });
    } catch (err) {
      console.log('Error sending sticker:', err);
    } finally {
      await removeFiles([media, sticker]);
    }
  },
}