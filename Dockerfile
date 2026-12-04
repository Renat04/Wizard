FROM node:22-alpine

RUN corepack enable && corepack prepare pnpm@10.8.0 --activate

WORKDIR /app

ENV PNPM_MINIMUM_RELEASE_AGE=0

COPY . .

# Alte node_modules aus dem Repo entfernen, damit pnpm sauber neu installieren kann
RUN rm -rf node_modules client/node_modules server/node_modules shared/node_modules

# Client bauen
RUN cd client && pnpm install --config.minimumReleaseAge=0 && pnpm run build

# Server-Abhängigkeiten inkl. tsx sauber installieren
RUN cd server && pnpm install --config.minimumReleaseAge=0 && pnpm add -D tsx

EXPOSE 3001

CMD ["sh", "-c", "cd server && node ./node_modules/tsx/dist/cli.mjs src/index.ts"]