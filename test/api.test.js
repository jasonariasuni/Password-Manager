// starts the real server with a throwaway database and uses the api like the website does
const { test, before, after } = require("node:test");
const assert = require("node:assert");
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");
const sqlite3 = require("sqlite3");

const folder = fs.mkdtempSync(path.join(os.tmpdir(), "vault-test-"));
const dbFile = path.join(folder, "test.db");
const base = "http://localhost:3987/api";
let server;

before(async () => {
  server = spawn(process.execPath, ["server.js"], {
    cwd: path.join(__dirname, ".."),
    env: { ...process.env, PORT: "3987", DB_FILE: dbFile, JWT_SECRET: "test-jwt", ENCRYPTION_KEY: "test-key" },
    stdio: ["ignore", "pipe", "inherit"],
  });
  // the first thing the server prints is "server running"
  await new Promise((resolve, reject) => {
    server.stdout.once("data", resolve);
    server.once("exit", () => reject(new Error("server did not start")));
  });
});

after(async () => {
  server.kill();
  await new Promise((resolve) => server.once("exit", resolve));
  fs.rmSync(folder, { recursive: true, force: true });
});

async function call(method, url, body, token) {
  const res = await fetch(base + url, {
    method,
    headers: { "Content-Type": "application/json", Authorization: token ? `Bearer ${token}` : "" },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
}

async function register(email) {
  const { data } = await call("POST", "/auth/register", { name: "Test", email, password: "long-enough" });
  return data.token;
}

test("register and login follow the rules", async () => {
  await register("rules@test.com");
  const login = (password) => call("POST", "/auth/login", { email: "rules@test.com", password });

  assert.equal((await login("long-enough")).status, 200);
  assert.equal((await login("wrong-password")).status, 401);
  assert.equal((await call("POST", "/auth/login")).status, 400);

  const again = { name: "Test", email: "rules@test.com", password: "long-enough" };
  assert.equal((await call("POST", "/auth/register", again)).status, 409);
  assert.equal((await call("POST", "/auth/register", { ...again, password: "short" })).status, 400);
});

test("a password can be saved, read and deleted, but only by its owner", async () => {
  const owner = await register("owner@test.com");
  const other = await register("other@test.com");

  const saved = await call("POST", "/passwords", { siteName: "GitHub", password: "s3cret-ñ" }, owner);
  assert.equal(saved.status, 201);

  const list = async (token) => (await call("GET", "/passwords", null, token)).data.passwords;
  assert.equal((await list(owner))[0].password, "s3cret-ñ");
  assert.deepEqual(await list(other), []);

  assert.equal((await call("DELETE", `/passwords/${saved.data.id}`, null, other)).status, 404);
  assert.equal((await call("DELETE", `/passwords/${saved.data.id}`, null, owner)).status, 200);
  assert.deepEqual(await list(owner), []);
});

test("the vault needs a valid token", async () => {
  assert.equal((await call("GET", "/passwords")).status, 401);
  assert.equal((await call("GET", "/passwords", null, "fake")).status, 401);
});

test("the database only holds text encrypted with ENCRYPTION_KEY", async () => {
  const token = await register("key@test.com");
  const { data } = await call("POST", "/passwords", { siteName: "Bank", password: "plain-text" }, token);

  const db = new sqlite3.Database(dbFile);
  const row = await new Promise((resolve, reject) => {
    db.get("SELECT passwordEncrypted FROM passwords WHERE id = ?", [data.id], (err, r) => (err ? reject(err) : resolve(r)));
  });
  await new Promise((resolve) => db.close(resolve));

  // decrypt it by hand with the key from the env, to prove that key was really used
  const [iv, tag, encrypted] = row.passwordEncrypted.split(":").map((part) => Buffer.from(part, "hex"));
  const key = crypto.createHash("sha256").update("test-key").digest();
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv).setAuthTag(tag);
  assert.equal(decipher.update(encrypted, null, "utf8") + decipher.final("utf8"), "plain-text");
});

test("generated passwords have the right length and every character type", async () => {
  const token = await register("gen@test.com");
  const generate = async (length) => (await call("GET", `/passwords/generate?length=${length}`, null, token)).data.password;

  const password = await generate(20);
  assert.equal(password.length, 20);
  for (const type of [/[A-Z]/, /[a-z]/, /[0-9]/, /[^A-Za-z0-9]/]) assert.match(password, type);
  assert.equal((await generate(1)).length, 8);
  assert.equal((await generate(9999)).length, 64);
});
