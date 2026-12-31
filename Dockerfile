FROM node:24-slim

ARG FFMPEG_BASE=https://github.com/FFmpeg-Builds/FFmpeg-Builds/releases/download/latest
ARG FFMPEG_FILE=ffmpeg-n9.1-latest-linux64-gpl-9.1.tar.xz

RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl xz-utils \
 && cd /tmp \
 && curl -fsSLO "$FFMPEG_BASE/$FFMPEG_FILE" \
 && curl -fsSLO "$FFMPEG_BASE/checksums.sha256" \
 && grep "$FFMPEG_FILE" checksums.sha256 | sha256sum -c - \
 && mkdir ffmpeg \
 && tar -xJf "$FFMPEG_FILE" -C ffmpeg --strip-components=1 \
 && install -m 0755 ffmpeg/bin/ffmpeg ffmpeg/bin/ffprobe /usr/local/bin/ \
 && rm -rf /tmp/* /var/lib/apt/lists/*

# fail the build if this ffmpeg can't do what the bot needs
RUN ffmpeg -hide_banner -version | head -n 1 \
 && ffmpeg -hide_banner -encoders | grep -q libwebp_anim \
 && ffmpeg -hide_banner -encoders | grep -q libx264 \
 && ffmpeg -hide_banner -demuxers | grep -q webp_anim

WORKDIR /app

COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

ENV NODE_ENV=production

CMD ["node", "src/index.js"]