import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs/promises';
import os from 'node:os';
import nodeWebpmux from "node-webpmux";

export async function processMedia(args) {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn('ffmpeg', args);
    let stderr = '';
    
    ffmpeg.stderr.on('data', (data) => {
      stderr += data.toString();
    });
    
    ffmpeg.on('error', (err) => {
      reject(err);
    });
    
    ffmpeg.on('close', (code) => {
      if (code === 0) {
        resolve('Media processing finished.');
      } else {
        reject(new Error(`FFmpeg ended with error code ${code}\n${stderr}`));
      }
    });
  });
}

export async function hasAudio(filepath) {
  return new Promise((resolve, reject) => {
    const args = [
      '-v', 'error',
      '-select_streams', 'a',
      '-show_entries', 'stream=codec_type',
      '-of', 'json',
      filepath
    ];
    const ffprobe = spawn('ffprobe', args);
    let stdout = '';
    let stderr = '';
    
    ffprobe.stdout.on('data', (data) => {
      stdout += data;
    });
    
    ffprobe.stderr.on('data', (data) => {
      stderr += data;
    });
    
    ffprobe.on('error', reject);
    
    ffprobe.on('close', (code) => {
      if (code !== 0) {
        return reject(new Error(`ffprobe exited with code ${code} : ${stderr}`));
      }
      
      try {
        const { streams = [] } = JSON.parse(stdout);
        resolve(streams.length > 0);
      } catch (err) {
        reject(err);
      }
    });
  });
}

export function extractPackAuthor(args) {
  const string = args.join(' ');
  const pack = string.match(/-(?:p|pack)\s+(.+?)(?=\s+-|$)/i)?.[1];
  const author = string.match(/-(?:a|author)\s+(.+?)(?=\s+-|$)/i)?.[1];
  if (!pack && !author) return ['Bot', 'Vegito'];;
  return [pack, author];
}

export function extractFps(args) {
  const match = args.join(' ').match(/-fps\s+(\d+(?:\.\d+)?)(?=\s+-|$)/i);
  const fps = Number(match?.[1]);
  if (!Number.isFinite(fps) || fps <= 0 || fps > 30) return 'fps=15';
  return `fps=${fps}`;
}

export function extractQuality(args) {
  const match = args.join(' ').match(/-(?:quality|q)\s+(\d+)(?=\s+-|$)/i);
  const quality = Number(match?.[1]);
  if (!Number.isInteger(quality) || quality < 0 || quality > 100) return 50;
  return quality;
}

export const generateRandomFile = (extension) => path.join(os.tmpdir(), `${crypto.randomUUID() + extension}`);

export async function removeFiles(files) {
  for (const file of files) {
    try {
      await fs.unlink(file);
    } catch (err) {
      console.error(`Failed to delete ${file}`);
    }
  }
}

export async function addStickerMetadata(buffer, pack, author) {
  const img = new nodeWebpmux.Image();
  await img.load(buffer);
  
  const json = {
    'sticker-pack-id': `${pack}${author}`.replace(/\s/g, ''),
    'sticker-pack-name': pack,
    'sticker-pack-publisher': author,
  };
  const headerBuffer = Buffer.from([
    0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x41, 0x57, 0x07, 0x00, 0x9e, 0x00, 0x00, 0x00, 0x16, 0x00, 0x00, 0x00
  ]);
  const jsonBuffer = Buffer.from(JSON.stringify(json), 'utf-8');
  const exif = Buffer.concat([headerBuffer, jsonBuffer]);
  exif.writeUIntLE(jsonBuffer.length, 14, 4);
  img.exif = exif;
  return await img.save(null);
}