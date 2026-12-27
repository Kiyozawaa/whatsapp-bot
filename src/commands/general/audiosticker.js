import { downloadMediaMessage, getContentType } from '@whiskeysockets/baileys';
import fs from 'node:fs/promises';
import { addStickerMetadata, hasAudio, extractFps, extractQuality, extractPackAuthor, generateRandomFile, processMedia, removeFiles } from './../../utils/stickers.js';
import { parseMessage } from './../../utils/parser.js';

export default {
  name: 'audiosticker',
  desc: 'Make an audio sticker.',
  aliases: ['as', 'soundsticker'],
  parameters: '-author || -a, -pack || -p, -crop || -c, -stretch || -s, -quality || -q, -fps',
  usage: 'as -p My Stickers -a Vegito',
  async run(ctx, msg, args) {
    const jid = msg.key.remoteJid;
    const { content, contentType, quoted, quotedType } = parseMessage(msg);
    const supportedTypes = ['videoMessage'];
    const isVideo = contentType === 'videoMessage' || quotedType === 'videoMessage';
    const media = generateRandomFile('.mp4');
    const sticker = generateRandomFile('.webp');
    const audio = generateRandomFile('.ogg');
    const [pack, author] = extractPackAuthor(args);
    const crop = args.some(arg => ['-crop', '-c'].includes(arg));
    const stretch = args.some(arg => ['-stretch', '-s'].includes(arg));
    const fps = extractFps(args);
    const quality = extractQuality(args);
    const filter = [
      `fps=${fps}`,
      crop ? 'crop=min(iw\\,ih):min(iw\\,ih)' : null,
      'format=rgba',
      `scale=512:512${stretch ? '' : ':force_original_aspect_ratio=decrease'}`
    ].filter(Boolean).join(',');
    const videoArgs = [
      '-i', media,
      '-c:v', 'libwebp',
      '-vf', filter,
      '-quality', quality,
      sticker
    ];
    const audioArgs = [
      '-i', media,
      '-vn',
      '-map', '0:a:0',
      '-ac', 1,
      '-c:a', 'libopus',
      '-b:a', '32k',
      '-ar', 48000,
      '-avoid_negative_ts', 'make_zero',
      audio];
    
    if (contentType === 'conversation' || (contentType === 'extendedTextMessage' && !quotedType)) {
      return ctx.sock.sendMessage(jid, { text: 'No media provided.' }, { quoted: msg });
    }
    
    if (!isVideo) {
      return ctx.sock.sendMessage(jid, { text: 'Unsupported media.' }, { quoted: msg });
    }
    
    if (supportedTypes.includes(quotedType)) {
      msg.message = quoted;
    }
    
    if (isVideo && msg.message.videoMessage.seconds > 10) {
      return ctx.sock.sendMessage(jid, { text: 'Video length exceeds 10 seconds.'}, { quoted: msg });
    }
    
    try {
      const buffer = await downloadMediaMessage(msg, 'buffer', {}, { reuploadRequest: ctx.sock.updateMediaMessage });
      await fs.writeFile(media, buffer);
      if (!await hasAudio(media)) {
        return ctx.sock.sendMessage(jid, { text: 'Given video does not have any audio. Please use the `-sticker` command instead.' }, { quoted: msg });
      }
    } catch (err) {
      return ctx.sock.sendMessage(jid, { text: 'Failed to download video. Please try again.' }, { quoted: msg });
    }
    
    try {
      try {
        await fs.access(media);
      } catch {
        return ctx.sock.sendMessage(jid, { text: 'Failed to read media file. Please try again.' }, { quoted: msg });
      }
      await processMedia(videoArgs);
      await processMedia(audioArgs);
      
      try {
        await fs.access(sticker);
      } catch (err) {
        return ctx.sock.sendMessage(jid, { text: 'Failed to create sticker. Please try again.' }, { quoted: msg });
      }
      
      const stickerObj = await addStickerMetadata(await fs.readFile(sticker), pack, author);
      
      return ctx.sock.sendMessage(jid,
        { sticker: Buffer.from(stickerObj),
          sound: { url: audio }
        },
        { quoted: msg }
      );
    } catch (err) {
      console.log('Error sending sticker:', err);
    } finally {
      await removeFiles([media, audio, sticker]);
    }
  },
}