// Checks a running API from the outside, the way a client uses it.
// Usage: node scripts/smoke.mjs [url]   (Node 18 or newer, no packages)
import assert from 'node:assert/strict';

const url = process.argv[2] ?? 'http://localhost:3000';
const run = Date.now().toString(36);

async function call(method, path, { token, body } = {}) {
  const response = await fetch(url + path, {
    method,
    headers: {
      ...(body && { 'content-type': 'application/json' }),
      ...(token && { 'x-member-token': token }),
    },
    body: body && JSON.stringify(body),
  });
  return { status: response.status, text: await response.text() };
}

async function expect(name, status, ...request) {
  const result = await call(...request);
  assert.equal(result.status, status, `${name}: ${result.text}`);
  console.log(`ok  ${name}`);
  return result.text;
}

async function member(name) {
  const username = `${name}-${run}`;
  const password = 'smoke-test-1';
  const id = await expect(`${name} registers`, 201, 'POST', '/auth/register', {
    body: { name, username, password },
  });
  const token = await expect(`${name} logs in`, 201, 'POST', '/auth/login', {
    body: { username, password },
  });
  return { id, token, username };
}

const owner = await member('owner');
const helper = await member('helper');

await expect('a wrong password is refused', 401, 'POST', '/auth/login', {
  body: { username: owner.username, password: 'not-the-password' },
});
await expect('the list needs a token', 401, 'GET', '/todo');

const title = `smoke ${run}`;
const id = await expect('a member creates a todo', 201, 'POST', '/todo', {
  token: owner.token,
  // Already overdue, so the timed job picks it up once it is in progress.
  body: { title, description: 'from the smoke test', due_date: '2021-01-01' },
});
await expect('a member is assigned', 204, 'POST', `/todo/${id}/member`, {
  token: owner.token,
  body: { members: [helper.id] },
});

const list = JSON.parse(
  await expect('members can list todos', 200, 'GET', '/todo', {
    token: helper.token,
  }),
);
const todo = list.find((item) => item.id === id);
assert.equal(todo?.status, 0, 'a new todo is not started');
assert.equal(todo.assigned_members[0]?.member.id, helper.id);
assert.ok(!JSON.stringify(list).includes('"password"'), 'no password in the list');
console.log('ok  the list has the todo and no passwords');

await expect('only the owner can edit', 403, 'PATCH', `/todo/${id}`, {
  token: helper.token,
  body: { status: 1 },
});
await expect('the owner starts the todo', 204, 'PATCH', `/todo/${id}`, {
  token: owner.token,
  body: { status: 1 },
});
await expect('only the owner can delete', 403, 'DELETE', `/todo/${id}`, {
  token: helper.token,
});

// The todo stays in progress and overdue. Within a minute the API logs this line:
console.log(`expect in the log: notify to ${helper.username} :: ${title} is expired.`);
