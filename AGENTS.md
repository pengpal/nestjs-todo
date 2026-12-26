# nestjs-todo

A todo API from 2021, kept as it was written. The files around it only make it easy to run and check.

## Rules

- Do not change `src/`, `package.json`, `package-lock.json`, `docker-compose.yaml` or the TypeScript, Jest and Nest config unless the owner asks for it. That includes upgrades, formatting and fixes. Report a bug instead.
- `npm run lint` rewrites files (`--fix`). Do not run it.
- Never commit `.env`, `ormconfig.json` or `src/migration/`.
- `compose.yaml` is for trying the app on one machine. Its passwords are public, so keep its port on `127.0.0.1`.

## Commands

- Run everything: `docker compose up --build --wait`
- Check it from the outside: `node scripts/smoke.mjs`. It registers two members, and the API allows 10 rate-limited requests a minute, so wait between many runs.
- Stop: `docker compose down`. Add `--volumes` to delete the data too.
- `.github/workflows/ci.yml` runs the same steps, waits for an overdue notification in the log, and scans the git history for secrets.

There are no unit tests, so `npm test` finds nothing.

## Where things are

- `src/auth/`: register, login, profile. A JWT goes in the `x-member-token` header.
- `src/todo/`, `src/assigned-member/`, `src/member/`: features. `src/model/`: TypeORM entities, which also hold the validation rules.
- `src/schedule/notification.service.ts` looks for overdue todos every minute and adds a job per assigned member. `src/consumer/notification.consumer.ts` handles the jobs.
- `src/config/config.service.ts` reads the environment variables.

## Gotchas

- Needs Node 22 or older, because of `@nestjs/bull` 0.4.
- Install with `--legacy-peer-deps`.
- The app runs from source with `ts-node`. The entity path in the config is `src/model/**`, so `node dist/main` does not work.
- `MODE` must be `DEV` for a database without SSL.
- `docker-compose.yaml` (2021) starts only the databases. `compose.yaml` starts the API too, with tables from `schema:sync`. Do not mix their databases.
- An overdue todo in progress is notified again every minute until its status changes.
