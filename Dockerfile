FROM node:22-alpine

RUN corepack enable && corepack prepare pnpm@10.8.0 --activate

WORKDIR /app

ENV PNPM_MINIMUM_RELEASE_AGE=0

COPY . .

# Client bauen
RUN cd client && pnpm install --config.minimumReleaseAge=0 && pnpm run build

# Server-Abhängigkeiten inklusive tsx installieren und Ausführungsrechte sicherstellen
RUN cd server && pnpm install --config.minimumReleaseAge=0 && pnpm add -D tsx && chmod -R +x node_modules/.bin || true

EXPOSE 3001

CMD ["sh", "-c", "cd server && ./node_modules/.bin/tsx src/index.ts"]