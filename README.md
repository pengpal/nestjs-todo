<div align="center">

<img src="icon.svg" alt="" width="112">

# NestJS Todo

A todo API where members can assign tasks to each other and get notified when one is overdue. I built it in 2021.

`NestJS 8` `TypeScript` `TypeORM` `PostgreSQL` `Redis` `Bull`

</div>

- [x] Only members can create a todo, and it starts as `not_started`
- [x] Every member can list the todos
- [x] Only the owner can edit a todo, change its status or delete it (soft delete)
- [x] Assigned members are notified when a todo in progress is overdue or deleted
- [x] Registering and creating todos are rate limited

## Quick start

You need Docker with Compose 2.

```sh
git clone https://github.com/pengpal/nestjs-todo.git
cd nestjs-todo
docker compose up --build
```

The API runs at `http://localhost:3000`, with the database and tables ready. The passwords in `compose.yaml` are public, so use it only on your own machine.

To see it work, run `node scripts/smoke.mjs` in a second terminal (Node.js 18 or newer). It signs up two members, assigns a todo that is already overdue, and prints the notification to look for in the log.

<details>
<summary>Run it without the API container, for development</summary>

You need Docker and Node.js 22 or older. Node 23 removed a function that this version of `@nestjs/bull` still calls.

```sh
npm install --legacy-peer-deps
cp .env.example .env
```

Change the secret and passwords in `.env`, then start the databases, create the tables and run the server:

```sh
docker compose -f docker-compose.yaml up -d
npm run typeorm:migration:generate -- init
npm run typeorm:migration:run
npm run start:dev
```

Docker also starts pgAdmin on port 8081 and RedisInsight on port 8001.

</details>

## How it works

Notifications go through a queue, so the API doesn't wait for them:

```
every minute: find overdue todos ──┐
                                   ├──> Redis queue ──> consumer ──> log
owner deletes a todo in progress ──┘
```

One job is added per assigned member. The consumer only writes to the log for now, so sending an email or a push message would be a change in one file, `src/consumer/notification.consumer.ts`.

- Login uses Passport: a local strategy for the password and a JWT strategy for the `x-member-token` header.
- `ValidationPipe` with `whitelist` drops any field that isn't in the DTO.
- The rate limit goes by IP address and still works behind a proxy. Change it with `RATE_LIMIT_ALLOW`, which is 10 requests a minute by default.

## Endpoints

Log in to get a token, then send it in the `x-member-token` header. It lasts 7 days.

| Method | Path | Body | Who can use it |
| --- | --- | --- | --- |
| POST | `/auth/register` | `name`, `username`, `password` (8 to 20 characters) | Anyone |
| POST | `/auth/login` | `username`, `password` | Anyone |
| GET | `/auth/profile` | | Members |
| GET | `/todo` | | Members |
| POST | `/todo` | `title`, `description`, `due_date` | Members |
| PATCH | `/todo/:id` | `title`, `description` or `status` | Owner |
| DELETE | `/todo/:id` | | Owner |
| POST | `/todo/:id/member` | `members`, a list of member IDs | Members |
| DELETE | `/todo/:id/member` | `members`, a list of member IDs | Members |

`status` is `0` for not started, `1` for in progress and `2` for complete.

<br>

<a href="https://github.com/pengpal"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/pengpal/pengpal/main/art/headers/nestjs-todo-dark.svg"><img src="https://raw.githubusercontent.com/pengpal/pengpal/main/art/headers/nestjs-todo-light.svg" alt="Back to pengpal's profile"></picture></a>
