import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs/promises';

export async function processMedia(args) {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn('ffmpeg', args);
      
    // ffmpeg.stderr.on('data', (data) => {
    //   console.log(`FFmpeg log: ${data}`);
    // });
    
    ffmpeg.on('error', (err) => {
      reject(err);
    });
    
    ffmpeg.on('close', (code) => {
      if (code === 0) {
        resolve('Media processing finished.');
      } else {
        reject(new Error(`FFmpeg ended with error code: ${code}`));
      }
    });
  });
}

export function extractPackAuthor(args) {
  const defaults = ['Bot', 'Vegito'];
  if (!args.length) return defaults;
  const string = args.join(' ');
  const pack = string.match(/-(?:p|pack)\s+(.+?)(?=\s+-(?:a|author|c|crop|s|stretch)\b|$)/i)?.[1];
  const author = string.match(/-(?:a|author)\s+(.+?)(?=\s+-(?:p|pack|c|crop|s|stretch)\b|$)/i)?.[1];
  if (!pack && !author) return defaults;
  return [pack, author];
}

export function extractFps(args) {
  const match = args.join(' ').match(/-fps\s+(\d+(?:\.\d+)?)/i);
  const fps = Number(match?.[1]);

  if (!Number.isFinite(fps) || fps <= 0 || fps > 30) {
    return 'fps=15';
  }

  return `fps=${fps}`;
}

export function extractQuality(args) {
  const match = args.join(' ').match(/-(?:quality|q)\s+(\d+)/i);
  const quality = Number(match?.[1]);

  if (!Number.isInteger(quality) || quality < 0 || quality > 100) {
    return 50;
  }

  return quality;
}

export function randomFile(extension) {
  const dirname = path.dirname(fileURLToPath(import.meta.url));
  const stickerpath = path.join(dirname, '..', '..', 'files');
  return path.join(stickerpath, `${crypto.randomUUID() + extension}`);
}

export async function removeFiles(files) {
  for (const file of files) {
    try {
      await fs.unlink(file);
    } catch (err) {
      console.error('Failed to delete files:', err);
    }
  }
}