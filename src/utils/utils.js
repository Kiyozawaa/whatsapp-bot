import { spawn } from 'node:child_process';

export async function createSticker(args) {
  return new Promise((resolve, reject) => {
    const ffmpeg = spawn('ffmpeg', args);
      
    ffmpeg.stderr.on('data', (data) => {
      console.log(`FFmpeg log: ${data}`);
    });
    
    ffmpeg.on('error', (err) => {
      reject(err);
    });
    
    ffmpeg.on('close', (code) => {
      if (code === 0) {
        resolve('Image processing finished.');
      } else {
        reject(new Error(`FFmpeg ended with error code: ${code}`));
      }
    });
  });
}

export function extractPackAuthor(args) {
  if (!args.length) return ['Bot', 'Vegito'];
  const string = args.join(' ');
  const pack = string.match(/-(?:p|pack)\s+(.+?)(?=\s+-(?:a|author)\b|$)/i)?.[1];
  const author = string.match(/-(?:a|author)\s+(.+?)(?=\s+-(?:p|pack)\b|$)/i)?.[1];
  return [pack, author];
}