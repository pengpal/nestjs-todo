## Pre Requisite

- docker and docker-compose
- node.js
- nest.js cli

## Feature

- [x] Ready To Run.
- [x] Postgres Database as Container.
- [x] Config Service
- Read and Ensure .env variable.
- [x] .env Sample.
- [x] Connect Postgres Database.

**Member**

- [x] Register Member.
- [x] X-Member-Token.

**Todo**

- [x] Only member can create new todo with **not_started** status.
- [x] Every member can list **existing** todo.
- [ ] Only todo **owner** can update their **title** and **description**.
- [ ] Only todo **owner** can change status.
- [ ] Only todo **owner** can delete todo(soft delete).
- [ ] Only todo **owner** can assign todo to member.
- [ ] Send notification to all assigned member when **owner** delete **active** todo.
- [ ] Run a **background scheduler** to notify all assigned members.

## How To

### Run Project

1.  Clone Project
    ```
    git clone https://github.com/pengpal/NestJS-todo.git
    npm install
    ```
2.  Run Database As Container.
    ```
    docker-compose up -d
    ```
3.  Run Project.
    ```
    npm run start:dev
    ```

---
