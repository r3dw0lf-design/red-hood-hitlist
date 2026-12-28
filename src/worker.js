/**
 * Red Hood Hit List — Cloudflare Pages "advanced mode" worker.
 *
 *   /api/*   -> accounts + cloud saves (backed by D1, binding name: DB)
 *   anything else -> your static files (index.html etc.)
 *
 * Security notes
 *  - Passwords: PBKDF2-SHA256, 100k iterations (the Workers maximum), random 16-byte salt per user.
 *  - Sessions: random 256-bit token in an HttpOnly + Secure + SameSite=Lax cookie.
 *    Only the SHA-256 of the token is stored in the database.
 *  - CSRF: JSON-only bodies + same-origin check on every write.
 *  - Usernames are unique case-insensitively (UNIQUE index on username_lower).
 *  - Login / register / username-check are rate limited.
 */

import { isOffensive } from "./namefilter.js";

const RENAME_SECONDS = 7 * 24 * 3600;
const PBKDF2_ITERATIONS = 100000;
const SESSION_SECONDS = 30 * 24 * 3600;
const MAX_SAVE_BYTES = 900000;
const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/;
const RESERVED = new Set(["admin", "administrator", "root", "system", "support", "moderator", "mod", "staff", "owner", "null", "undefined", "anonymous", "guest", "redhood", "red_hood", "batman"]);

const enc = new TextEncoder();
const now = () => Math.floor(Date.now() / 1000);

const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Strict-Transport-Security": "max-age=31536000", ...extra },
  });

const fail = (status, error, extra = {}) => json({ error, ...extra }, status);

/* ---------- encoding / crypto helpers ---------- */

function toB64(bytes) {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}
function fromB64(str) {
  const s = atob(str);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
function toB64Url(bytes) {
  return toB64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
async function pbkdf2(password, salt, iterations) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, key, 256);
  return new Uint8Array(bits);
}
async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await pbkdf2(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2$${PBKDF2_ITERATIONS}$${toB64(salt)}$${toB64(hash)}`;
}
async function verifyPassword(password, stored) {
  try {
    const [scheme, iter, saltB64, hashB64] = stored.split("$");
    if (scheme !== "pbkdf2") return false;
    const hash = await pbkdf2(password, fromB64(saltB64), parseInt(iter, 10));
    return timingSafeEqual(hash, fromB64(hashB64));
  } catch (e) {
    return false;
  }
}
// Used so "no such user" takes as long as "wrong password" (stops username probing by timing).
const DUMMY_HASH = "pbkdf2$100000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";

/* ---------- request helpers ---------- */

function clientIp(request) {
  return request.headers.get("CF-Connecting-IP") || request.headers.get("X-Forwarded-For") || "local";
}

function cookieName(url) {
  return url.protocol === "https:" ? "__Host-hl_session" : "hl_session";
}

function readCookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const i = part.indexOf("=");
    if (i > -1 && part.slice(0, i).trim() === name) return decodeURIComponent(part.slice(i + 1).trim());
  }
  return null;
}

function sessionCookie(url, token, maxAge) {
  const secure = url.protocol === "https:" ? "; Secure" : "";
  return `${cookieName(url)}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

async function readJson(request) {
  const type = request.headers.get("Content-Type") || "";
  if (!type.toLowerCase().includes("application/json")) return { error: fail(415, "Expected JSON.") };
  if (Number(request.headers.get("Content-Length") || 0) > 2000000) return { error: fail(413, "Request is too large.") };
  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return { error: fail(400, "Bad request.") };
    return { body };
  } catch (e) {
    return { error: fail(400, "Bad request.") };
  }
}

/* ---------- rate limiting (stored in D1) ---------- */

async function rateBlocked(env, key, limit) {
  const row = await env.DB.prepare("SELECT count, reset_at FROM rate_limits WHERE key = ?").bind(key).first();
  if (row && row.reset_at > now() && row.count >= limit) return row.reset_at - now();
  return 0;
}
async function rateHit(env, key, windowSec) {
  const t = now();
  const row = await env.DB.prepare("INSERT INTO rate_limits (key, count, reset_at) VALUES (?1, 1, ?2) ON CONFLICT(key) DO UPDATE SET count = CASE WHEN reset_at <= ?3 THEN 1 ELSE count + 1 END, reset_at = CASE WHEN reset_at <= ?3 THEN ?2 ELSE reset_at END RETURNING count, reset_at")
    .bind(key, t + windowSec, t).first();
  return { count: row.count, wait: row.reset_at - t };
}
const waitText = (sec) => (sec > 90 ? `${Math.ceil(sec / 60)} minutes` : `${sec} seconds`);

/* ---------- sessions ---------- */

async function createSession(env, request, url, userId) {
  const token = toB64Url(crypto.getRandomValues(new Uint8Array(32)));
  const t = now();
  await env.DB.prepare("INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .bind(await sha256Hex(token), userId, t, t + SESSION_SECONDS)
    .run();
  if (Math.random() < 0.05) {
    await env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(t).run();
    await env.DB.prepare("DELETE FROM rate_limits WHERE reset_at < ?").bind(t).run();
  }
  return sessionCookie(url, token, SESSION_SECONDS);
}

async function getSession(env, request, url) {
  const token = readCookie(request, cookieName(url));
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const row = await env.DB.prepare(
    "SELECT s.token_hash, s.expires_at, u.id, u.username FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?"
  ).bind(tokenHash).first();
  if (!row || row.expires_at <= now()) return null;
  // sliding expiry: renew when less than half the lifetime remains
  if (row.expires_at - now() < SESSION_SECONDS / 2) {
    await env.DB.prepare("UPDATE sessions SET expires_at = ? WHERE token_hash = ?").bind(now() + SESSION_SECONDS, tokenHash).run();
  }
  return { id: row.id, username: row.username, tokenHash };
}

/* ---------- validation ---------- */

function checkUsername(name) {
  if (typeof name !== "string") return "Enter a username.";
  if (!USERNAME_RE.test(name)) return "Username must be 3–20 characters: letters, numbers and underscores only.";
  if (RESERVED.has(name.toLowerCase())) return "That username is reserved. Pick another one.";
  if (isOffensive(name)) return "That username isn't allowed. Pick a clean one.";
  return null;
}
function checkPassword(pw, username) {
  if (typeof pw !== "string" || pw.length < 8) return "Password must be at least 8 characters.";
  if (pw.length > 128) return "Password is too long (max 128 characters).";
  if (username && pw.toLowerCase() === String(username).toLowerCase()) return "Password can't be the same as your username.";
  return null;
}

/* ---------- offensive names on existing accounts ---------- */

const flagTable = (env) => env.DB.prepare("CREATE TABLE IF NOT EXISTS name_flags (user_id INTEGER PRIMARY KEY, deadline INTEGER NOT NULL)").run();

// Older databases lack the newer columns, so add any that are missing.
async function feedbackTable(env) {
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS feedback (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER, username TEXT, note TEXT NOT NULL, created_at INTEGER NOT NULL, name TEXT, kind TEXT, rating INTEGER)").run();
  for (const col of ["name TEXT", "kind TEXT", "rating INTEGER"]) {
    try { await env.DB.prepare(`ALTER TABLE feedback ADD COLUMN ${col}`).run(); }
    catch (e) { if (!/duplicate column/i.test(String(e.message))) throw e; }
  }
}

async function removeUser(env, id) {
  await feedbackTable(env);
  await env.DB.batch(["saves", "sessions", "name_flags", "feedback"].map((t) => env.DB.prepare(`DELETE FROM ${t} WHERE user_id = ?`).bind(id))
    .concat(env.DB.prepare("DELETE FROM users WHERE id = ?").bind(id)));
}

// The 7 days start the first time the player is shown the warning.
async function nameStatus(env, user) {
  if (!isOffensive(user.username)) return {};
  await flagTable(env);
  await env.DB.prepare("INSERT OR IGNORE INTO name_flags (user_id, deadline) VALUES (?, ?)").bind(user.id, now() + RENAME_SECONDS).run();
  const row = await env.DB.prepare("SELECT deadline FROM name_flags WHERE user_id = ?").bind(user.id).first();
  if (row.deadline <= now()) {
    await removeUser(env, user.id);
    return { deleted: true };
  }
  return { renameBy: row.deadline };
}

async function purgeExpired(env) {
  await flagTable(env);
  const { results } = await env.DB.prepare("SELECT u.id, u.username FROM name_flags f JOIN users u ON u.id = f.user_id WHERE f.deadline <= ?").bind(now()).all();
  for (const u of results) if (isOffensive(u.username)) await removeUser(env, u.id);
}

async function rename(request, env, url) {
  const session = await getSession(env, request, url);
  if (!session) return fail(401, "Not signed in.", { code: "no_session" });
  const { body, error } = await readJson(request);
  if (error) return error;
  const status = await nameStatus(env, session);
  if (!status.renameBy) return fail(403, "This account doesn't need a new name.");
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const bad = checkUsername(username);
  if (bad) return fail(400, bad);
  try {
    await env.DB.prepare("UPDATE users SET username = ?, username_lower = ? WHERE id = ?").bind(username, username.toLowerCase(), session.id).run();
  } catch (e) {
    return fail(409, "That username is already taken.");
  }
  await env.DB.prepare("DELETE FROM name_flags WHERE user_id = ?").bind(session.id).run();
  return json({ username });
}

/* ---------- route handlers ---------- */

// Turnstile human check. Off until the TURNSTILE_SECRET variable is set, so the site works without it.
async function human(env, token, ip) {
  if (!env.TURNSTILE_SECRET) return true;
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: String(token || ""), remoteip: ip }), signal: AbortSignal.timeout(5000) });
    return (await r.json()).success === true;
  } catch { return false; }
}

async function register(request, env, url) {
  const { body, error } = await readJson(request);
  if (error) return error;
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = body.password;

  const ip = clientIp(request);
  const bad = checkUsername(username) || checkPassword(password, username);
  if (bad) return fail(400, bad);

  if (!(await human(env, body.cf, ip))) return fail(400, "Please complete the human check.");

  const hit = await rateHit(env, `reg:${ip}`, 3600); // count and check in one step, so parallel tries can't slip past
  if (hit.count > 10) return fail(429, `Too many sign-ups from this network. Try again in ${waitText(hit.wait)}.`);

  const lower = username.toLowerCase();
  const exists = await env.DB.prepare("SELECT id FROM users WHERE username_lower = ?").bind(lower).first();
  if (exists) return fail(409, "That username is already taken.", { code: "username_taken" });

  const hash = await hashPassword(password);
  let userId;
  try {
    const res = await env.DB.prepare("INSERT INTO users (username, username_lower, password_hash, created_at, last_login) VALUES (?, ?, ?, ?, ?)")
      .bind(username, lower, hash, now(), now())
      .run();
    userId = res.meta.last_row_id;
  } catch (e) {
    // two people grabbing the same name at the same moment: the UNIQUE index decides the winner
    return fail(409, "That username is already taken.", { code: "username_taken" });
  }

  const cookie = await createSession(env, request, url, userId);
  return json({ user: { id: userId, username } }, 201, { "Set-Cookie": cookie });
}

async function login(request, env, url) {
  const { body, error } = await readJson(request);
  if (error) return error;
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!username || !password || password.length > 128) return fail(400, "Enter your username and password.");

  const ip = clientIp(request);
  const lower = username.toLowerCase();
  const perUserKey = `login:${ip}:${lower}`;
  const perIpKey = `loginip:${ip}`;

  const mine = await rateHit(env, perUserKey, 900);
  const net = mine.count > 8 ? { count: 0, wait: 0 } : await rateHit(env, perIpKey, 900);
  if (mine.count > 8 || net.count > 40) return fail(429, `Too many failed attempts. Try again in ${waitText(mine.count > 8 ? mine.wait : net.wait)}.`);

  const user = await env.DB.prepare("SELECT id, username, password_hash FROM users WHERE username_lower = ?").bind(lower).first();
  const ok = await verifyPassword(password, user ? user.password_hash : DUMMY_HASH);

  if (!user || !ok) {
    return fail(401, "Wrong username or password.", { code: "bad_credentials" });
  }
  // right password: it does not count against the limits
  await env.DB.prepare("DELETE FROM rate_limits WHERE key = ?").bind(perUserKey).run();
  await env.DB.prepare("UPDATE rate_limits SET count = count - 1 WHERE key = ?").bind(perIpKey).run();

  const status = await nameStatus(env, user);
  if (status.deleted) return fail(401, "This account was deleted because its username was not changed in time.");
  await env.DB.prepare("DELETE FROM rate_limits WHERE key = ?").bind(perUserKey).run();
  await env.DB.prepare("UPDATE users SET last_login = ? WHERE id = ?").bind(now(), user.id).run();
  const cookie = await createSession(env, request, url, user.id);
  return json({ user: { id: user.id, username: user.username } }, 200, { "Set-Cookie": cookie });
}

async function logout(request, env, url) {
  const session = await getSession(env, request, url);
  if (session) await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(session.tokenHash).run();
  return json({ ok: true }, 200, { "Set-Cookie": sessionCookie(url, "", 0) });
}

async function me(request, env, url) {
  const session = await getSession(env, request, url);
  if (!session) return fail(401, "Not signed in.", { code: "no_session" });
  const status = await nameStatus(env, session);
  if (status.deleted) return fail(401, "Not signed in.", { code: "no_session" });
  return json({ user: { id: session.id, username: session.username }, renameBy: status.renameBy });
}

async function usernameCheck(request, env, url) {
  const ip = clientIp(request);
  const wait = await rateBlocked(env, `chk:${ip}`, 60);
  if (wait) return fail(429, "Slow down a little.");
  await rateHit(env, `chk:${ip}`, 600);
  const name = (url.searchParams.get("u") || "").trim();
  const bad = checkUsername(name);
  if (bad) return json({ available: false, reason: bad });
  const row = await env.DB.prepare("SELECT id FROM users WHERE username_lower = ?").bind(name.toLowerCase()).first();
  return json({ available: !row, reason: row ? "That username is already taken." : "" });
}

async function getSave(request, env, url) {
  const session = await getSession(env, request, url);
  if (!session) return fail(401, "Not signed in.", { code: "no_session" });
  const row = await env.DB.prepare("SELECT data, rev, updated_at FROM saves WHERE user_id = ?").bind(session.id).first();
  if (!row) return json({ rev: 0, data: null, updatedAt: null });
  return json({ rev: row.rev, data: row.data, updatedAt: row.updated_at });
}

async function putSave(request, env, url) {
  const session = await getSession(env, request, url);
  if (!session) return fail(401, "Not signed in.", { code: "no_session" });
  // generous cap: stops a script hammering the database
  const wait = await rateBlocked(env, `save:${session.id}`, 300);
  if (wait) return fail(429, `Saving too often. Try again in ${waitText(wait)}.`);
  await rateHit(env, `save:${session.id}`, 600);
  const { body, error } = await readJson(request);
  if (error) return error;

  const data = body.data;
  const baseRev = Number.isInteger(body.rev) ? body.rev : -1;
  if (typeof data !== "string" || data.length < 2) return fail(400, "Missing save data.");
  if (enc.encode(data).length > MAX_SAVE_BYTES) return fail(413, "Save is too large.");
  try {
    const parsed = JSON.parse(data);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("shape");
  } catch (e) {
    return fail(400, "Save data is not valid.");
  }
  if (baseRev < 0) return fail(400, "Missing revision.");

  const t = now();
  let ok = false;

  if (baseRev === 0) {
    // first ever save for this account: insert only if nothing exists yet
    const res = await env.DB.prepare("INSERT OR IGNORE INTO saves (user_id, data, rev, updated_at) VALUES (?, ?, 1, ?)").bind(session.id, data, t).run();
    ok = res.meta.changes === 1;
  } else {
    // compare-and-swap: only writes if nobody else saved since this device last synced
    const res = await env.DB.prepare("UPDATE saves SET data = ?, rev = rev + 1, updated_at = ? WHERE user_id = ? AND rev = ?")
      .bind(data, t, session.id, baseRev)
      .run();
    ok = res.meta.changes === 1;
  }

  const row = await env.DB.prepare("SELECT data, rev, updated_at FROM saves WHERE user_id = ?").bind(session.id).first();
  if (ok) return json({ rev: row.rev, updatedAt: row.updated_at });
  return fail(409, "This account was saved somewhere else.", { code: "conflict", rev: row ? row.rev : 0, data: row ? row.data : null, updatedAt: row ? row.updated_at : null });
}

async function changePassword(request, env, url) {
  const session = await getSession(env, request, url);
  if (!session) return fail(401, "Not signed in.", { code: "no_session" });
  const { body, error } = await readJson(request);
  if (error) return error;

  const wait = await rateBlocked(env, `pw:${session.id}`, 8);
  if (wait) return fail(429, `Too many attempts. Try again in ${waitText(wait)}.`);

  const row = await env.DB.prepare("SELECT password_hash FROM users WHERE id = ?").bind(session.id).first();
  if (!row || !(await verifyPassword(String(body.current || ""), row.password_hash))) {
    await rateHit(env, `pw:${session.id}`, 900);
    return fail(401, "Current password is wrong.");
  }
  const bad = checkPassword(body.next, session.username);
  if (bad) return fail(400, bad);

  const hash = await hashPassword(body.next);
  await env.DB.prepare("UPDATE users SET password_hash = ? WHERE id = ?").bind(hash, session.id).run();
  // sign out every other device
  await env.DB.prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash != ?").bind(session.id, session.tokenHash).run();
  return json({ ok: true });
}

async function deleteAccount(request, env, url) {
  const session = await getSession(env, request, url);
  if (!session) return fail(401, "Not signed in.", { code: "no_session" });
  const { body, error } = await readJson(request);
  if (error) return error;

  const wait = await rateBlocked(env, `pw:${session.id}`, 8);
  if (wait) return fail(429, `Too many attempts. Try again in ${waitText(wait)}.`);

  const row = await env.DB.prepare("SELECT password_hash FROM users WHERE id = ?").bind(session.id).first();
  if (!row || !(await verifyPassword(String(body.password || ""), row.password_hash))) {
    await rateHit(env, `pw:${session.id}`, 900);
    return fail(401, "Password is wrong.");
  }
  await feedbackTable(env);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM feedback WHERE user_id = ?").bind(session.id),
    env.DB.prepare("DELETE FROM saves WHERE user_id = ?").bind(session.id),
    env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(session.id),
    env.DB.prepare("DELETE FROM users WHERE id = ?").bind(session.id),
  ]);
  return json({ ok: true }, 200, { "Set-Cookie": sessionCookie(url, "", 0) });
}

/* ---------- monitoring ---------- */

async function health(env) {
  await env.DB.prepare("SELECT 1").first();
  return json({ ok: true });
}

async function clientLog(request, env) {
  const key = `log:${clientIp(request)}`;
  if (await rateBlocked(env, key, 20)) return fail(429, "Slow down.");
  await rateHit(env, key, 3600);
  const { body, error } = await readJson(request);
  if (error) return error;
  console.error("client error", String(body.message || "").slice(0, 300));
  return json({ ok: true });
}

/* ---------- feedback ---------- */

async function feedback(request, env, url) {
  const key = `fb:${clientIp(request)}`;
  const wait = await rateBlocked(env, key, 5);
  if (wait) return fail(429, `Too many notes. Try again in ${waitText(wait)}.`);
  const { body, error } = await readJson(request);
  if (error) return error;
  const note = typeof body.note === "string" ? body.note.trim() : "";
  if (!note || note.length > 500) return fail(400, "Write a note of 1 to 500 characters.");
  const name = typeof body.name === "string" ? body.name.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 40) : "";
  const kind = ["bug", "idea", "other"].includes(body.kind) ? body.kind : null;
  const rating = Number.isInteger(body.rating) && body.rating >= 1 && body.rating <= 5 ? body.rating : null;
  await rateHit(env, key, 3600);
  const session = await getSession(env, request, url);
  await feedbackTable(env);
  await env.DB.prepare("INSERT INTO feedback (user_id, username, note, created_at, name, kind, rating) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(session ? session.id : null, session ? session.username : null, note, now(), name || null, kind, rating).run();
  return json({ ok: true }, 201);
}

/* ---------- router ---------- */

async function handleApi(request, env) {
  const url = new URL(request.url);
  if (!env.DB) return fail(500, "Database is not connected. Add a D1 binding named DB and redeploy.", { code: "no_db" });

  const method = request.method;
  const path = url.pathname.replace(/\/+$/, "");

  if (method !== "GET" && method !== "HEAD") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail(403, "Cross-site requests are not allowed.");
  }

  try {
    if (path === "/api/register" && method === "POST") return await register(request, env, url);
    if (path === "/api/login" && method === "POST") return await login(request, env, url);
    if (path === "/api/logout" && method === "POST") return await logout(request, env, url);
    if (path === "/api/rename" && method === "POST") return await rename(request, env, url);
    if (path === "/api/me" && method === "GET") return await me(request, env, url);
    if (path === "/api/username-check" && method === "GET") return await usernameCheck(request, env, url);
    if (path === "/api/save" && method === "GET") return await getSave(request, env, url);
    if (path === "/api/save" && method === "PUT") return await putSave(request, env, url);
    if (path === "/api/password" && method === "POST") return await changePassword(request, env, url);
    if (path === "/api/delete-account" && method === "POST") return await deleteAccount(request, env, url);
    if (path === "/api/health" && method === "GET") return await health(env);
    if (path === "/api/log" && method === "POST") return await clientLog(request, env);
    if (path === "/api/feedback" && method === "POST") return await feedback(request, env, url);
    return fail(404, "Not found.");
  } catch (e) {
    console.error("api error", e && e.stack ? e.stack : e);
    return fail(500, "Server error. Please try again.");
  }
}

export default {
  async scheduled(event, env) {
    await purgeExpired(env);
  },
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) return handleApi(request, env);
    return env.ASSETS.fetch(request);
  },
};
