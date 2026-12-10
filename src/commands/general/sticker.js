import { downloadMediaMessage, getContentType } from '@whiskeysockets/baileys';
import { Sticker } from 'wa-sticker-formatter';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runFFmpeg } from './../../utils/utils.js';
import { parseMessage } from './../../utils/parser.js';

export default {
  name: 'sticker',
  desc: 'Make a sticker.',
  aliases: ['s'],
  async run(ctx, msg, args) {
    const jid = msg.key.remoteJid;
    const { content, contentType, quoted, quotedType } = parseMessage(msg);
    const supportedTypes = ['imageMessage'];
    const dirname = path.dirname(fileURLToPath(import.meta.url));
    const stickerpath = path.join(dirname, '..', '..', '..', 'files');
    const stickerin = path.join(stickerpath, 'mysticker.jpeg');
    const stickerout = path.join(stickerpath, 'mysticker.webp');
    const ffmpegargs = [
      '-y', //overwrite old sticker file if any
      '-i', stickerin,
      '-c:v', 'libwebp',
      '-vf', 'format=rgba,scale=512:512:force_original_aspect_ratio=decrease,pad=512:512:(ow-iw)/2:(oh-ih)/2:color=black@0',
      stickerout
    ];
    const pack = args.length ? '' : 'Bot';
    const author = args.length ? args.join(' ') : 'Vegito';
    let processMsg = msg;
    
    if (!supportedTypes.includes(contentType)) {
      console.log(`No supported content type: ${contentType}.\nChecking quoted msg if any: ${quotedType}`);
      if (!supportedTypes.includes(quotedType)) {
        await ctx.sock.sendMessage(jid, { text: 'Unsupported media type.' }, { quoted: msg });
        return;
      }
      processMsg = {
        key: msg.key,
        message: quoted
      };
    }
    
    try {
      const stream = await downloadMediaMessage(processMsg, 'stream', {}, { reuploadRequest: ctx.sock.updateMediaMessage });
      const writeStream = fs.createWriteStream(stickerin);
      stream.pipe(writeStream);
    } catch (err) {
      console.log('Error writing stream:', err);
      return;
    }
    
    try {
      await runFFmpeg(ffmpegargs);
      const sticker = new Sticker(stickerout, {
        pack: pack,
        author: author
      });
      const buffer = await sticker.toBuffer();
      await ctx.sock.sendMessage(jid, { sticker: buffer }, { quoted: msg });
    } catch (err) {
      console.log('Error sending sticker:', err);
    }
    
    try {
      fs.unlinkSync(stickerin);
      fs.unlinkSync(stickerout);
    } catch (err) {
      console.log('Error unlinking files:', err);
    }
  },
}