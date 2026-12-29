<div align="center">

<a href="https://profilio-orcin.vercel.app/">
  <img src="frontend/public/logo-full.png" alt="Profilio Logo" height="84" />
</a>

### **Your Little World. One Magical Link.**

*A privacy-first smart link hub, illustrated digital identity, owner-only document vault, and live creator growth observatory — built for every link, memory, and secret worth keeping close.*

[![Live App](https://img.shields.io/badge/Live%20Demo-profilio--orcin.vercel.app-65508D?style=for-the-badge&logo=vercel&logoColor=white)](https://profilio-orcin.vercel.app/)
[![Frontend](https://img.shields.io/badge/Frontend-React%20%2B%20TypeScript%20%2B%20Vite-39315F?style=for-the-badge&logo=react&logoColor=BBA8FF)](https://reactjs.org/)
[![3D Engine](https://img.shields.io/badge/3D%20Scene-Three.js%20%2B%20R3F-b83280?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Backend](https://img.shields.io/badge/Backend-Express%205%20%2B%20Node%2022-272044?style=for-the-badge&logo=nodedotjs&logoColor=E9C77B)](https://expressjs.com/)
[![Database](https://img.shields.io/badge/Database-PostgreSQL%20%7C%20SQLite-111025?style=for-the-badge&logo=postgresql&logoColor=A9D8F5)](https://www.postgresql.org/)

[✨ Explore Live Demo](https://profilio-orcin.vercel.app/) · [📱 Sample Profile](https://profilio-orcin.vercel.app/sample/alice_morgan) · [⚡ Quick Start](#-local-development) · [🚀 Deploy to Vercel](#-vercel--neon-postgres-deployment) · [🔌 API Reference](#-api-reference)

</div>

---

## ✨ Why Profilio?

Stop jumping between apps just to copy your own links, share personal essentials, or check how your channels are growing. **Profilio** brings everything together in one responsive, mobile-friendly space:

| Capability | What It Does |
| :--- | :--- |
| 🔗 **Instant Copy & One-Tap Open** | Open any link in one tap, copy individual URLs with sparkle feedback, or hit **Copy All** to grab your entire link stack instantly. |
| 🎨 **10 Illustrated Worlds** | Dual-shade themes with custom artwork backdrops, animated Daylight/Twilight modes, and a `1.5s` live flowing preview on `/`. |
| 🔐 **Owner-Only Personal Vault** | Store personal **Signatures, PAN Cards, IDs, Resumes/PDFs, Certificates**, and **Quick-Copy Snippets** strictly behind your JWT lock. |
| 🗝️ **Public ↔ Private & Friend Keys** | Switch visibility anytime. Lock your profile and mint **expiring `?key=` invite links** (`24h`, `7d`, `30d`, or permanent) + approved usernames & QR cards. |
| 📈 **Live Growth Observatory** | Sync live stats from **YouTube, GitHub, Reddit, and Instagram**, alongside real-time profile views, link clicks, and copy events. |
| ⚡ **Smart Context & Event Links** | Filter links by **Work / Social / Creator / Shop**, schedule temporary event links, auto-fetch favicons, and run link health checks. |

---

## 🌟 Feature Highlights

### 🪄 Enchanted 3D Fairytale Experience (`/`)
- **Daylight Fairytale & Celestial Twilight Modes** with smooth atmospheric transitions.
- **Skippable Movie Opening (`CinematicIntroOverlay`)** & **Lazy-Loaded Three.js Crystals/Petals (`FairytaleCanvas3D`)** with automatic reduced-motion and mobile performance fallbacks.
- **Interactive 3D Alice Morgan Smartphone (`AlicePhone3D`)**: Live theme switching, auto-flowing theme showcase, `↑ ↓` & drag-and-drop reordering, Context Profile filters, and one-tap **Copy / Copy All** with **Sparkle Burst** visual feedback.
- **Enchanted Waving Dori Storybook (`MagicDoriStory`)**: Scroll-synced chapter ribbons opening illustrated feature pop-ups.
- **Interactive Vault Locket & Growth Observatory**: Explore the private document chamber, expiring friend key portal, and live creator metrics showcase right from the homepage.

### 🎨 Ten Dual-Shade Illustrated Kingdoms
Every theme features custom illustrated artwork (`frontend/public/themes/`), distinct typography/accents, and matching profile styling:

| Theme | Vibe | Theme | Vibe |
| :--- | :--- | :--- | :--- |
| 🌸 **Anime Sakura** | Pastel cherry blossoms & dreamy skies | 💜 **Lavender & Pink** | Fairytale meadow & soft gradients |
| 🎬 **Creator Vibe** | Editorial studio spotlight | 🌴 **GTA 6 Vice** | Neon tropical sunset |
| 🍓 **Cotton Candy** | Sweet berry clouds & sky blue | ⚡ **Cyber Neon** | Futuristic electric grid |
| 🍵 **Matcha & Honey** | Calm botanical warmth | 🔥 **Doom Slayer** | Dramatic crimson & molten gold |
| 🌊 **Ocean Breeze** | Coastal turquoise & pearl | 🌙 **Midnight Velvet** | Celestial moonlight & stars |

### 🛡️ Owner-Only Document Vault (`/vault`) & Privacy Controls (`/settings`)
- **Document Locker (`vault_files`)**: Upload PNG, JPG, WebP, GIF, PDF, TXT, DOC, or DOCX files (up to **5 MB**), preview documents securely, **Download**, or **Copy Image as PNG** straight to your clipboard (`Cache-Control: no-store, private`).
- **Copy Vault (`vault_snippets`)**: Keep frequently needed text snippets ready for 1-tap copying.
- **Instant Visibility Toggle**: Choose **Public** or **Private** during signup or switch anytime from **Settings** (`PATCH /api/profile/privacy`).
- **Expiring Friend Access**: Share private profiles securely via revocable `?key=` tokens (`No expiry`, `24h`, `7d`, `30d`), allowlisted usernames, and downloadable QR cards.
- **User Rights & Legal**: Built-in JSON data export (`GET /api/profile/export/me`), one-click account deletion (`DELETE /api/auth/account`), plus `/privacy`, `/terms`, and `/cookies`.

---

## 🏗️ Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Wouter, Lucide Icons, Three.js / `@react-three/fiber`
- **Backend**: Node.js `>=22`, Express 5, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `multer`, CORS
- **Authentication**: Email/Password + **Google OAuth 2.0** (`/api/auth/google`)
- **Database**: Dual **PostgreSQL** (`pg`, Neon / Vercel Postgres ready) & **SQLite** (zero-config local development)
- **Deployment**: Unified **Vercel** Serverless Function (`api/index.js`) + Static Vite SPA (`frontend/dist`)

---

## 📂 Project Architecture

```text
profilio/
├── api/
│   └── index.js                         # Vercel Serverless Express entry handler
├── vercel.json                          # Vercel build, SPA rewrites & /api function config
├── package.json                         # Root workspace build & Node >=22 engine config
├── backend/
│   ├── server.js                        # Express 5 app, CORS, health probe & SPA fallback
│   ├── config/
│   │   └── database.js                  # Dual PostgreSQL (pg) & SQLite auto-detecting adapter
│   ├── controllers/
│   │   ├── authController.js            # Register, Login, Google OAuth 2.0, Account Delete
│   │   ├── profileController.js         # Profile save, Privacy toggle, Sync stats, Export, Friend keys
│   │   └── vaultController.js           # Owner-only Document Vault CRUD & content streaming
│   ├── middleware/
│   │   ├── auth.js                      # JWT & optional friend-auth verification
│   │   └── upload.js                    # Avatar & profile media upload middleware
│   └── routes/
│       ├── authRoutes.js                # /api/auth/* + in-memory rate limiter
│       ├── profileRoutes.js             # /api/profile/*
│       └── vaultRoutes.js               # /api/vault/* (no-store private headers)
└── frontend/
    ├── public/
    │   ├── logo-full.png                # Transparent Profilio wordmark & mark
    │   └── themes/                      # Custom artwork for all 10 illustrated themes
    └── src/
        ├── App.tsx                      # Wouter routes & global providers
        ├── components/
        │   ├── magic-dori-story.tsx     # Interactive Waving Dori storybook & theme portals
        │   └── landing/
        │       ├── AlicePhone3D.tsx     # Interactive 3D sample phone preview
        │       ├── CinematicIntroOverlay.tsx
        │       ├── EnchantedVaultLocket.tsx
        │       ├── FairytaleCanvas3D.tsx
        │       ├── GrowthObservatory.tsx
        │       ├── MagicalBackdrop.tsx
        │       └── SparkleBurst.tsx
        └── pages/
            ├── home.tsx                 # Enchanted 3D Fairytale landing page (/)
            ├── register.tsx & login.tsx # Email + Google OAuth + Public/Private onboarding
            ├── dashboard.tsx            # Link hub editor, reordering, context & event links
            ├── vault.tsx                # Owner-only Document Vault & Quick-Copy snippets
            ├── analytics.tsx            # Live Growth Observatory & social API sync
            ├── settings.tsx             # Privacy switch, friend keys, QR, export & delete
            ├── public-profile.tsx       # Live /p/:username profile viewer
            ├── sample-profile.tsx       # Interactive showcase (/sample/:username)
            └── legal.tsx                # Privacy Policy, Terms of Service & Cookie Notice
```

---

## 🗺️ Frontend Routes

| Route | Access | Description |
| :--- | :--- | :--- |
| `/` | Public | Enchanted 3D Fairytale landing experience with interactive phone preview |
| `/sample/:username` | Public | Interactive sample creator showcase (e.g. `/sample/alice_morgan`) |
| `/p/:username` | Public / Key-Protected | Live user profile (enforces privacy & expiring `?key=` rules) |
| `/login` · `/register` | Public | Email/password & Google OAuth 2.0 onboarding with Public/Private toggle |
| `/dashboard` | Authenticated | Link editor, Context Profiles, Event Links, themes & Link Health Check |
| `/vault` | Owner Only | Personal Document Locker (IDs, Signature, PAN, PDFs) & Copy Vault |
| `/analytics` | Owner Only | Views, clicks, copy metrics & live YouTube / GitHub / Reddit / IG sync |
| `/preview` | Owner Only | Live studio preview of your Profilio page |
| `/settings` | Owner Only | Public/Private switcher, Friend Key generator, QR card, Export & Delete |
| `/privacy` · `/terms` · `/cookies` | Public | Full Privacy Policy, Terms of Service, and Cookie Notice |

---

## 🔌 API Reference

### System & Auth
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | — | Health check returning DB adapter status (`postgres` / `sqlite`) |
| `POST` | `/api/auth/register` | — | Register account (`public` or `private`, rate-limited) |
| `POST` | `/api/auth/login` | — | Login and issue JWT |
| `DELETE` | `/api/auth/account` | JWT | Permanently delete user account & associated data |
| `GET` | `/api/auth/google/status` | — | Check whether Google OAuth env credentials are configured |
| `GET` | `/api/auth/google` | — | Redirect user to Google OAuth 2.0 consent screen |
| `GET` | `/api/auth/google/callback` | — | Exchange OAuth code and return session token to `/google-callback` |

### Profiles, Privacy & Analytics
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/profile/discover` | — | List opt-in public creator cards |
| `GET` | `/api/profile/:username` | Optional / `?key=` | Fetch profile (enforces owner JWT, friend `?key=`, or approved username) |
| `POST` | `/api/profile/save` | JWT | Save profile info, links, vault snippets & avatar (`multipart/form-data`) |
| `PATCH` | `/api/profile/privacy` | JWT | Toggle account visibility between Public and Private |
| `POST` | `/api/profile/regenerate-share-key` | JWT | Mint/rotate expiring friend share keys (`24h`, `7d`, `30d`, none) |
| `POST` | `/api/profile/sync-stats` | JWT | Sync YouTube, GitHub, Reddit, or Instagram follower/karma counts |
| `POST` | `/api/profile/check-links` | JWT | Check health status of configured profile URLs |
| `GET` | `/api/profile/analytics/me` | JWT | Retrieve owner views, clicks, copies & growth history |
| `GET` | `/api/profile/export/me` | JWT | Export owner profile & links as JSON |
| `POST` | `/api/profile/:username/view` | — | Record a profile view event |
| `POST` | `/api/profile/link/:id/click` | — | Record a link click event |
| `POST` | `/api/profile/link/:id/copy` | — | Record a link copy event |

### Owner-Only Personal Vault (`/api/vault`)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/api/vault/files` | JWT | List metadata for owner's uploaded vault files (`Cache-Control: no-store`) |
| `POST` | `/api/vault/files` | JWT | Upload a document (`file` multipart field, max 5 MB) |
| `PATCH` | `/api/vault/files/:id` | JWT | Rename or update metadata/category for a vault document |
| `GET` | `/api/vault/files/:id/content` | JWT | Stream/download the raw file bytes strictly for the file owner |
| `DELETE` | `/api/vault/files/:id` | JWT | Permanently delete a vault document |

---

## ⚡ Local Development

### Prerequisites
- **Node.js** `>= 22.0.0`
- **npm** `>= 10`

### 1. Clone & Install
```bash
git clone https://github.com/pra27-06/profilio.git
cd profilio
npm --prefix backend install
npm --prefix frontend install --include=dev
```

### 2. Configure Environment Variables
Create `backend/.env` (never commit `.env` to Git):

```env
PORT=5000
JWT_SECRET=replace-with-a-long-random-secret
FRONTEND_URL=http://localhost:5173

# Optional — omit to use local SQLite automatically
# DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require

# Optional — enable Google OAuth 2.0 Sign-In
# GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
# GOOGLE_CLIENT_SECRET=your-google-client-secret
# GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# Optional — enable automated YouTube subscriber sync (free YouTube Data API v3 quota)
# YOUTUBE_API_KEY=your-youtube-data-api-v3-key
```

### 3. Run Locally
```bash
# Terminal 1 — Start Express API Server (http://localhost:5000)
node backend/server.js

# Terminal 2 — Start Vite Frontend Dev Server (http://localhost:5173)
npm --prefix frontend run dev
```

Or build the frontend bundle so the Express server serves everything directly on one port:

```bash
npm --prefix frontend run build
node backend/server.js
```

---

## 🚀 Vercel + Neon Postgres Deployment

Profilio is pre-configured for zero-friction deployment on **Vercel** via [`vercel.json`](vercel.json) and [`api/index.js`](api/index.js):

1. **Import Repository**: Connect `pra27-06/profilio` in the Vercel dashboard (Root Directory `./`). `vercel.json` automatically installs frontend + backend dependencies, builds `frontend/dist`, bundles `backend/**` into `/api/index.js`, and configures SPA routing.
2. **Connect PostgreSQL**: Attach a **Neon Postgres** (or any Postgres) database in Vercel Storage. `backend/config/database.js` automatically detects `DATABASE_URL` or `POSTGRES_URL` and initializes all schema tables (`users`, `links`, `profile_items`, `vault_snippets`, `stats_history`, `vault_files`).
3. **Add Vercel Environment Variables**:
   - `JWT_SECRET` — secure random string
   - `FRONTEND_URL` — `https://your-app.vercel.app`
   - `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` — from Google Cloud Console
   - `GOOGLE_CALLBACK_URL` — `https://your-app.vercel.app/api/auth/google/callback`
   - `YOUTUBE_API_KEY` — optional YouTube Data API v3 key
4. **Google Cloud Console Redirect URI**: Add `https://your-app.vercel.app/api/auth/google/callback` under **Authorized redirect URIs** and `https://your-app.vercel.app` under **Authorized JavaScript origins**.
5. **Verify**: Visit `/api/health` and confirm `{ "status": "ok", "db": "postgres" }`.

---

<div align="center">

Built with ✨ & 💜 · [**Profilio Live**](https://profilio-orcin.vercel.app/)

</div>
