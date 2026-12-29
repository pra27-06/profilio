<div align="center">

<img src="frontend/public/logo-full.png" alt="Profilio Logo" height="68" />

<h3>One hub. Every link. Public or private — with live stats &amp; illustrated themes.</h3>

<p>
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express 5" />
  <img src="https://img.shields.io/badge/SQLite_%7C_PostgreSQL-336791?style=for-the-badge&logo=postgresql&logoColor=white" alt="SQLite and PostgreSQL" />
</p>

<p>
  <strong>Stop hopping across five apps just to copy your own links.</strong><br />
  Profilio is a full-stack Linktree-style hub where anyone can open accounts in one tap, copy individual or all links instantly, reorder moving links, sync live follower stats, and share publicly or privately with friends.
</p>

</div>

---

## ✨ Key Features

| Capability | Details |
| :--- | :--- |
| **⚡ 1-Tap Open & Copy** | Every link card supports direct navigation (`target="_blank"`), per-link clipboard copy, **Copy All** export, live search filter, and a scannable/downloadable **QR Code** modal. |
| **↕️ Moving Links Builder** | Add unlimited social or custom links with drag-and-drop and `↑` / `↓` reordering, visibility toggles, custom badge labels, and automatic domain normalization. |
| **🔒 Friend-Only Private Mode** | Toggle **Public** vs **Private** at signup or in the Studio. Private profiles lock out strangers while allowing access via a revocable secret link (`/p/:username?key=...`) or an **Approved Friends** username list. |
| **📡 Connected Apps & Live Sync** | Auto-sync live follower/karma counts from **GitHub** & **Reddit** (zero API key), **YouTube** (`YOUTUBE_API_KEY`), and **Instagram** (Meta Graph API token), with visitor visibility controls. |
| **🎨 10 Illustrated Themes** | Full-bleed custom illustrated backdrops with glassmorphic cards: `GTA 6 Vice`, `Doom Slayer`, `Anime Sakura`, `Creator Vibe`, `Cyber Neon`, `Lavender & Pink`, `Cotton Candy`, `Ocean Breeze`, `Matcha & Honey`, and `Midnight Velvet`. |
| **🔑 Personal Copy Vault** | Store quick-copy snippets (portfolio blurb, UPI ID, promo codes, resume text) inside Private Mode or share selected snippets with approved friends. |
| **🗂️ Context Profiles (`?group=`)** | Tag links into `Work`, `Social`, `Creator`, or `Shop` groups so visitors can filter links—or share `/p/username?group=work` directly. |
| **⏳ Expiring & Event Links** | Set `24h`, `7d`, or `30d` expirations on private friend share links, plus start/end schedules on temporary event links. |
| **🩺 Health Check & Favicons** | Verify link reachability in one click and auto-fetch site favicons for custom/website links. |
| **📊 Live Growth & Copy Tracking** | Dedicated private `/analytics` dashboard tracking views, clicks, **copy events**, and connected app followers with growth charts. |
| **☁️ Dual SQLite & PostgreSQL** | Uses SQLite locally out of the box and automatically switches to **PostgreSQL** (`pg`) whenever `DATABASE_URL` is configured for cloud hosting. |

---

## 🧱 Architecture

```text
profilio/
├── backend/
│   ├── config/database.js           # SQLite schema, safe migrations & shareKey backfill
│   ├── controllers/
│   │   ├── authController.js        # Register, login, & Google OAuth 2.0 handlers
│   │   └── profileController.js     # Profile CRUD, friend-key ACL, URL normalization & analytics
│   ├── middleware/
│   │   ├── auth.js                  # Strict & optional JWT Bearer verification
│   │   └── upload.js                # Multer disk upload handler
│   ├── routes/
│   │   ├── authRoutes.js            # /api/auth/*
│   │   └── profileRoutes.js         # /api/profile/*
│   ├── services/socialSync.js       # Live GitHub, Reddit, YouTube & Instagram stats sync
│   ├── .env.example                 # Environment template
│   └── server.js                    # Express 5 API + static SPA & /uploads server
├── frontend/
│   ├── public/themes/*.jpg          # 10 illustrated theme backgrounds
│   ├── public/logo-full.png         # Transparent Profilio logotype
│   └── src/
│       ├── components/              # ProfileView, QrModal, GoogleAuthButton, AppLayout, Toast
│       ├── lib/                     # Auth context, theme context, platform formatters & types
│       └── pages/                   # Home, Login, Register, Dashboard, Preview, Settings, PublicProfile
└── package.json                     # Workspace orchestration scripts
```

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure Environment (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and set your secrets:

```env
PORT=5000
JWT_SECRET=your_strong_jwt_secret

# Optional — enables PostgreSQL persistence for cloud hosting (leave blank locally for SQLite)
DATABASE_URL=

# Optional — enables "Continue with Google"
# Google Cloud Console Redirect URI: http://localhost:5000/api/auth/google/callback
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Optional — enables live YouTube subscriber sync for all users
YOUTUBE_API_KEY=
```

### 3. Build & Run

**Production / Single-Server Mode** (serves both API & built React app at `http://localhost:5000`):

```bash
npm run build
npm start
```

**Development Mode** (hot-reload Vite dev server with `/api` & `/uploads` proxy):

```bash
# Terminal 1 — Express API (port 5000)
npm run dev:backend

# Terminal 2 — Vite React dev server (port 5173)
npm run dev:frontend
```

---

## 🔌 API Reference

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Create account (`username`, `password`, optional `isPrivate`) & return JWT. |
| `POST` | `/api/auth/login` | Public | Authenticate user and issue 7-day Bearer JWT. |
| `GET` | `/api/auth/google/status` | Public | Check whether Google OAuth credentials are configured. |
| `GET` | `/api/auth/google` | Public | Redirect to Google OAuth 2.0 consent flow. |
| `GET` | `/api/auth/google/callback` | Public | Exchange OAuth code, upsert user, and redirect with JWT hash. |

### Profiles, Privacy & Live Sync (`/api/profile`)

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/profile/:username` | Optional | Fetch profile (`?key=<shareKey>`, owner JWT, or approved friend JWT required when `isPrivate=1`). |
| `POST` | `/api/profile/save` | Bearer JWT | Save profile info, privacy settings, theme, stats, connected apps, and ordered `items`. |
| `POST` | `/api/profile/sync-stats` | Bearer JWT | Pull live follower/subscriber/karma counts from connected platforms. |
| `POST` | `/api/profile/regenerate-share-key` | Bearer JWT | Rotate `shareKey` (with optional `expiresInHours`) and revoke old links. |
| `POST` | `/api/profile/check-links` | Bearer JWT | Check reachability and auto-fetch favicons for profile links. |
| `GET` | `/api/profile/analytics/me` | Bearer JWT | Personal live growth summary, history snapshots, clicks & copies. |
| `GET` | `/api/profile/discover` | Public | List public profiles that explicitly opted into discovery. |
| `POST` | `/api/profile/:username/view` | Public | Increment profile view counter. |
| `POST` | `/api/profile/link/:id/click` | Public | Increment click counter for a specific link item. |
| `POST` | `/api/profile/link/:id/copy` | Public | Increment copy counter for a specific link item. |
| `GET` | `/api/health` | Public | Server health check. |

---

## 🛡️ Privacy & Security Model

- **Zero-leak private profiles**: When `isPrivate` is enabled, unauthenticated requests to `/api/profile/:username` return `{ isPrivate: true, profile: null }` without exposing bio, photo, stats, or links.
- **Revocable friend access**: Private users can share `/p/:username?key=<shareKey>` or whitelist specific Profilio usernames in `allowedViewers`, and rotate keys at any time.
- **Clean repository hygiene**: `.env`, SQLite `.db` files, user uploads, `node_modules/`, and `frontend/dist/` are excluded via `.gitignore`.
