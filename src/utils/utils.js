import { spawn } from 'node:child_process';

export async function runFFmpeg(args) {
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
        resolve('Image processing finished.');
      } else {
        reject(new Error`FFmpeg ended with error code: ${code}`);
      }
    });
  });
}