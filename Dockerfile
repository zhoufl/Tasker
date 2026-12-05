FROM node:22-bookworm-slim

WORKDIR /app

COPY tasker-web/package*.json ./
RUN npm ci

COPY tasker-web .
RUN npm run build

EXPOSE 8788

CMD ["npx", "wrangler", "pages", "dev", "dist", "--ip", "0.0.0.0", "--port", "8788", "--persist-to", "/data"]
