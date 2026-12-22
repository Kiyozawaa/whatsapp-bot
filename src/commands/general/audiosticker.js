import { downloadMediaMessage, getContentType } from '@whiskeysockets/baileys';
import { Sticker } from 'wa-sticker-formatter';
import fs from 'node:fs/promises';
import { processMedia, extractPackAuthor, randomFile, removeFiles } from './../../utils/stickers.js';
import { parseMessage } from './../../utils/parser.js';

export default {
  name: 'audiosticker',
  desc: 'Make an audio sticker.',
  aliases: ['as', 'soundsticker'],
  async run(ctx, msg, args) {
    const jid = msg.key.remoteJid;
    const { content, contentType, quoted, quotedType } = parseMessage(msg);
    const supportedTypes = ['videoMessage'];
    const isVideo = contentType === 'videoMessage' || quotedType === 'videoMessage';
    const media = randomFile('.mp4');
    const sticker = randomFile('.webp');
    const audio = randomFile('.ogg');
    const [pack, author] = extractPackAuthor(args);
    const crop = args.some(arg => ['-crop', '-c'].includes(arg));
    const stretch = args.some(arg => ['-stretch', '-s'].includes(arg));
    const filter = [
      crop ? 'crop=min(iw\\,ih):min(iw\\,ih)' : null,
      'format=rgba',
      `scale=512:512${stretch ? '' : ':force_original_aspect_ratio=decrease'}`
    ].filter(Boolean).join(',');
    const videoArgs = [
      '-i', media,
      '-c:v', 'libwebp',
      '-vf', filter,
      '-r', 15,
      '-quality', 50,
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
      return ctx.sock.sendMessage(jid, { text: 'The video length exceeds 10 seconds.'}, { quoted: msg });
    }
    
    try {
      console.time('Download')
      const buffer = await downloadMediaMessage(msg, 'buffer', {}, { reuploadRequest: ctx.sock.updateMediaMessage });
      console.timeEnd('Download')
      console.time('Write to file')
      await fs.writeFile(media, buffer);
      console.timeEnd('Write to file')
    } catch (err) {
      return ctx.sock.sendMessage(jid, { text: 'Failed to download video Please try again.' }, { quoted: msg });
    }
    
    try {
      try {
        await fs.access(media);
      } catch {
        return ctx.sock.sendMessage(jid, { text: 'Failed to read media file.' }, { quoted: msg });
      }
      console.time('video process')
      await processMedia(videoArgs);
      console.timeEnd('video process')
      console.time('audio process')
      await processMedia(audioArgs);
      console.timeEnd('audio process')
      
      try {
        await fs.access(sticker);
      } catch (err) {
        return ctx.sock.sendMessage(jid, { text: 'Failed to create sticker.' }, { quoted: msg });
      }
      
      console.time('Sticker object generation')
      const stickerObj = new Sticker(sticker, {
        pack,
        author
      });
      console.timeEnd('Sticker object generation')
      console.time('Sending sticker')
      await ctx.sock.sendMessage(jid,
        { sticker: await stickerObj.toBuffer(),
          sound: { url: audio }
        },
        { quoted: msg }
      );
      console.timeEnd('Sending sticker')
    } catch (err) {
      console.log('Error sending sticker:', err);
    } finally {
      await removeFiles([media, audio, sticker]);
    }
  },
}