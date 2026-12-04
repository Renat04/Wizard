FROM node:22-alpine

# pnpm aktivieren
RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# Alle Projektordner kopieren (inkl. shared, client, server)
COPY . .

# Abhängigkeiten installieren & Client bauen
RUN cd client && pnpm install && pnpm run build
RUN cd server && pnpm install

# Render setzt PORT automatisch (Server nutzt process.env.PORT || 3001)
EXPOSE 3001

CMD ["sh", "-c", "cd server && pnpm exec tsx src/index.ts"]