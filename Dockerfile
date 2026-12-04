FROM node:22-alpine

RUN corepack enable && corepack prepare pnpm@latest --activate

WORKDIR /app

# Mindestalter-Prüfung für frisch veröffentlichte Pakete wie lucide-react@1.87.0 deaktivieren
ENV npm_config_minimum_release_age=0

COPY . .

# Abhängigkeiten installieren & Client bauen
RUN cd client && pnpm install && pnpm run build
RUN cd server && pnpm install

EXPOSE 3001

CMD ["sh", "-c", "cd server && pnpm exec tsx src/index.ts"]