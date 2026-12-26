# Runs the 2021 code as it is, on a Node version it still works with.
# @nestjs/bull 0.4 breaks on Node 23 and newer.
FROM node:22-slim
WORKDIR /app
RUN chown node:node /app
USER node
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --legacy-peer-deps --no-audit --no-fund
COPY --chown=node:node . .
# The database config points at src/**/*.ts, so the app runs from source, not from dist.
# schema:sync creates the tables, so a first run needs no migration files.
CMD ["sh", "-c", "npm run typeorm -- schema:sync && exec node -r tsconfig-paths/register -r ts-node/register src/main.ts"]
