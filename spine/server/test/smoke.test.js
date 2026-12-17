// Smoke tests that need no database: every route and model module loads, and the
// password hook hashes on save. Run with `npm test` (Node's built-in test runner).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";

const load = async (dir) => {
  for (const f of readdirSync(new URL(`../src/${dir}/`, import.meta.url))) {
    await import(`../src/${dir}/${f}`);
  }
};

test("route and model modules load", async () => {
  await load("models");
  await load("routes");
});

test("User pre-save hook hashes the password", async () => {
  const { default: User } = await import("../src/models/User.js");
  const user = new User({ name: "Test", email: "test@spine.dev", password: "secret123" });
  await new Promise((resolve, reject) => {
    const r = User.hooks.execPre("save", user, [], (err) => (err ? reject(err) : resolve()));
    if (r && typeof r.then === "function") r.then(resolve, reject);
  });
  assert.match(user.password, /^\$2[aby]\$/);
  assert.notEqual(user.password, "secret123");
});
