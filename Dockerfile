FROM node:24-slim

RUN apt-get update \
 && apt-get install -y --no-install-recommends \
    curl \
    xz-utils \
    ca-certificates \
 && rm -rf /var/lib/apt/lists/*

# Install static FFmpeg
RUN curl -L https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz \
    -o /tmp/ffmpeg.tar.xz \
 && tar -xf /tmp/ffmpeg.tar.xz -C /tmp \
 && cp /tmp/ffmpeg-*-amd64-static/ffmpeg /usr/local/bin/ \
 && cp /tmp/ffmpeg-*-amd64-static/ffprobe /usr/local/bin/ \
 && rm -rf /tmp/ffmpeg*

RUN ffmpeg -version

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

ENV NODE_ENV=production

CMD ["node", "src/index.js"]