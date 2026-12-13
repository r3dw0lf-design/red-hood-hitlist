# Red Hood — H!T LIST (Cloudflare edition)

The game plus **accounts and cloud saves**.

```
hitlist-cloudflare/
├── public/                 <- this whole folder is what you deploy
│   ├── index.html          the game (login screen + cloud sync built in)
│   ├── _worker.js          the server: /api/register, /api/login, /api/save ...
│   └── _headers            security headers
├── schema.sql              database tables (run once)
├── wrangler.toml           Cloudflare config
├── package.json            handy scripts
└── README.md               this file
```

How it works: the game talks to `/api/*` on **your own site**, handled by `_worker.js`.
Accounts, sessions and every player's save live in a **Cloudflare D1** database (free tier is plenty).
Each username owns exactly one save, and it follows that account to any device.

---

## Deploy (about 10 minutes)

### Option A — Dashboard only (no command line)

1. **Create the database**
   Cloudflare dashboard → **Storage & databases → D1 SQL database → Create**.
   Name it `hitlist-db`.
2. **Create the tables**
   Open the database → **Console** tab → paste the *entire* contents of `schema.sql` → **Execute**.
3. **Create the site**
   **Workers & Pages → Create → Pages → Upload assets** (Direct Upload).
   Name it (e.g. `red-hood-hitlist`) and drag in the **`public` folder** (the one containing `index.html`, `_worker.js` and `_headers`). Deploy.
4. **Connect the database to the site**
   Your Pages project → **Settings → Bindings → Add → D1 database**
   - Variable name: **`DB`** (must be exactly this)
   - Database: `hitlist-db`
   Do this for **Production** (and Preview if you use it).
5. **Redeploy** (Deployments → the three dots → *Retry deployment*, or upload the folder again).
   Bindings only take effect on the *next* deployment.
6. Open your `*.pages.dev` URL. You should see the login screen. Create an account. Done.

### Option B — Wrangler (command line)

```bash
npm install
npx wrangler login
npx wrangler d1 create hitlist-db        # copy the database_id it prints into wrangler.toml
npm run db:init:remote                   # creates the tables
npm run deploy
```

### Custom domain
Pages project → **Custom domains → Set up a domain**. Cookies and logins work on any domain, no changes needed.

---

## Test locally

```bash
npm install
npm run db:init:local
npm run dev        # http://localhost:8788
```

---

## What's protected

| Thing | How |
|---|---|
| Passwords | PBKDF2-SHA256, 100,000 iterations, unique random salt per user. Never stored in plain text. |
| Login sessions | Random 256-bit token in an `HttpOnly`, `Secure`, `SameSite=Lax` cookie (JavaScript can't read it). Only a hash of the token is stored. Lasts 30 days. |
| Unique usernames | 3–20 letters/numbers/underscore, **case-insensitive** (`Jason` = `jason`). Enforced by the database itself, so two people signing up at the same instant can't both get it. |
| Brute force | 8 wrong passwords per account per network = 15 minute lockout. Sign-ups and username checks are limited too. |
| Cross-site attacks | JSON-only API + same-origin check on every write. |
| Two devices at once | Every save has a revision number. If another device saved first, you're asked which progress to keep. Nothing is silently overwritten. |
| Shared computers | Logging out wipes that account's save from the browser. |

**Honest limit:** this is a browser game, so the game logic runs on the player's device. A determined player can edit their own save with developer tools. That's fine for a personal/friends game, but don't build a competitive leaderboard on these saves without adding server-side validation.

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| "Accounts aren't available on this server yet" | The D1 binding isn't set, or you didn't redeploy after adding it (steps 4–5). The variable name must be exactly `DB`. |
| "Database is not connected" in the browser network tab | Same as above. |
| Login screen appears every time | Your browser is blocking cookies or you're in a private window that clears storage. |
| Nothing happens on `/api/...` locally | Use `npm run dev` (it runs the worker). Opening `index.html` directly still works, but only in offline mode. |
| Fonts / hero image missing | They load from the internet (Google Fonts and an external image host). That's separate from accounts. |

## Before going public

- **Backups:** D1 Time Travel. `npx wrangler d1 time-travel info hitlist-db` shows a restore point; `npx wrangler d1 time-travel restore hitlist-db --timestamp=<time>` restores it (overwrites the database, so practise on a copy).
- **Uptime:** point a monitor at `/api/health`.
- **Logs:** Workers dashboard → your Worker → Logs.
- **Spending:** stay on the free plan, or set a billing alert if you upgrade.

## Reading feedback

D1 → `hitlist-db` → Console:

```sql
SELECT datetime(created_at,'unixepoch') AS sent, username, name, kind, rating, note FROM feedback ORDER BY id DESC LIMIT 50;
```

## Managing players

View accounts in the dashboard: D1 → `hitlist-db` → Console:

```sql
SELECT id, username, datetime(created_at,'unixepoch') AS joined, datetime(last_login,'unixepoch') AS last_seen FROM users;
-- remove a player completely:
DELETE FROM saves WHERE user_id = 7; DELETE FROM sessions WHERE user_id = 7; DELETE FROM users WHERE id = 7;
```
