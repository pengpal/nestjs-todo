# NestJS Todo

A todo API where members can assign tasks to each other. A background job checks for overdue tasks every minute. I built it in 2021 with NestJS, Postgres and Redis.

## What it does

- Members register and log in, and passwords are hashed with bcrypt.
- Every member can see the full todo list.
- Only the owner can edit or delete a todo. Deleting is a soft delete.
- When a todo in progress passes its due date or gets deleted, a Redis queue picks up a notification for each assigned member. Notifications are written to the server log. No email or push message is sent.
- Registering and creating todos are limited to 10 requests a minute per IP. Change this with `RATE_LIMIT_ALLOW`.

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

## Run it

You need Docker and Node.js 22 or older. Node 23 removed a function that this version of `@nestjs/bull` still calls.

```sh
git clone https://github.com/pengpal/nestjs-todo.git
cd nestjs-todo
npm install --legacy-peer-deps
cp .env.example .env
```

Change the secret and passwords in `.env`, then start the databases, create the tables and run the server:

```sh
docker-compose up -d
npm run typeorm:migration:generate -- init
npm run typeorm:migration:run
npm run start:dev
```

The API runs at `http://localhost:3000`. Docker also starts pgAdmin on port 8081 and RedisInsight on port 8001.

## Built with

NestJS 8, TypeORM, PostgreSQL, Redis, Bull and Passport.

<br>

<a href="https://github.com/pengpal#gh-light-mode-only"><img src="https://raw.githubusercontent.com/pengpal/pengpal/main/art/headers/nestjs-todo-light.svg" alt="Back to pengpal's profile"></a>
<a href="https://github.com/pengpal#gh-dark-mode-only"><img src="https://raw.githubusercontent.com/pengpal/pengpal/main/art/headers/nestjs-todo-dark.svg" alt="Back to pengpal's profile"></a>
