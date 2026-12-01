FROM node:22-slim

WORKDIR /app

# scripts/somon_classifier.py (stdlib only) picks Somon categories during import.
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 \
  && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm install --force

COPY . .

RUN npm run build

ENV NODE_ENV=production
ENV PORT=3000

EXPOSE 3000

CMD ["npx", "tsx", "server.ts"]
