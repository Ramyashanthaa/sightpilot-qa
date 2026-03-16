FROM node:20-slim

RUN apt-get update && apt-get install -y \
    wget gnupg ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=optional --ignore-scripts
RUN npx playwright install --with-deps chromium

COPY . .
RUN mkdir -p screenshots

EXPOSE 3000
ENV NODE_ENV=production

CMD ["npx", "ts-node", "apps/server/src/index.ts"]
