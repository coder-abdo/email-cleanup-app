# 📬 Neglected Email Tracker

<p align="center">
  <img src="public/favicon.ico" alt="Logo" width="80" height="80" style="border-radius: 20%;" />
</p>

<h3 align="center">Neglected Email Tracker</h3>

<p align="center">
  Declare bankruptcy on neglected emails. Automatically analyze, flag, and purge stale subscriptions and unopened clutter from your Gmail inbox while you sleep.
</p>

<p align="center">
  <a href="https://nuxt.com/">
    <img src="https://img.shields.io/badge/Nuxt-4.x-00DC82?style=for-the-badge&logo=nuxt.js&logoColor=white" alt="Nuxt" />
  </a>
  <a href="https://www.prisma.io/">
    <img src="https://img.shields.io/badge/Prisma-7.x-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma" />
  </a>
  <a href="https://sqlite.org/">
    <img src="https://img.shields.io/badge/SQLite-3-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
  </a>
  <a href="https://tailwindcss.com/">
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  </a>
</p>

---

## 🌟 Key Features

*   **Secure Authentication**: Log in securely using Google OAuth 2.0 with strict CSRF state protection.
*   **Gmail Analysis Engine**: Scans your inbox automatically using the Gmail REST API for:
    *   **Stale Unread Emails**: Messages that have been unread for more than 30 days.
    *   **Unopened Newsletters**: Unread subscriptions that contain "unsubscribe" headers or links.
*   **Estimated Space Recoverable**: Calculates potential space savings (e.g., 0.1 MB per unread email, 0.25 MB per newsletter).
*   **One-Click Purge**: Safely move bulk unread clutter and old newsletters out of your Inbox directly to the **Trash** (using batch modify API requests) without deleting anything permanently.
*   **Encrypted Tokens at Rest**: Sensitive Google Access and Refresh tokens are encrypted using **AES-256-GCM** inside the database.
*   **Database Caching**: Logs email metric snapshots in SQLite, falling back to cached statistics if Google API limits are hit or credentials expire.

---

## 🏗️ Architecture Flow

The following diagram illustrates how authentication, session management, and the email tracking engine communicate:

```mermaid
sequenceDiagram
    actor User as User Browser
    participant App as Nuxt Application (Server & App)
    participant Google as Google OAuth / Gmail API
    participant DB as SQLite DB (via Prisma)

    User->>App: Click "Connect with Google"
    App-->>User: Redirect to Google Consent Screen (with CSRF oauth_state)
    User->>Google: Consent to gmail.modify permissions
    Google-->>App: Redirect to Callback with Authorization Code & State
    App->>App: Verify State cookie (anti-CSRF check)
    App->>Google: Exchange Code for Access & Refresh Tokens
    Google-->>App: Return Tokens & User Email
    App->>App: Encrypt Tokens with AES-256-GCM
    App->>DB: Upsert User & Encrypted Tokens
    App->>DB: Create Session
    App-->>User: Set session_token Cookie & Redirect to Dashboard
    User->>App: Load Dashboard (calls /api/engine/metrics)
    App->>DB: Read Encrypted Access Token
    App->>Google: Query Gmail (is:unread, etc.)
    Google-->>App: Return email list/metadata
    App->>App: Process metrics (calculate totals & space saved)
    App->>DB: Cache/Log current metrics in EmailStat table
    App-->>User: Return metrics JSON to render UI
```

---

## 🛠️ Tech Stack

*   **Frontend & API**: [Nuxt 4](https://nuxt.com/) (Vue 3, Vue Router, Composables architecture).
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/) for fluid layouts and rich dark-mode aesthetics.
*   **Database Layer**: [Prisma ORM](https://www.prisma.io/) with [Better-SQLite3](https://github.com/WiseLibs/better-sqlite3) as the lightweight local database.
*   **External Integration**: Google REST APIs (OAuth2, UserInfo, Gmail v1).
*   **Security**: `node:crypto` AES-256-GCM cryptography, secure HttpOnly cookies, and security-hardened headers.

---

## ⚙️ Configuration & Setup

### 1. Google Cloud Platform (GCP) Console Setup

To query the Gmail API, you need to create OAuth credentials in the Google Cloud Console:

1.  Go to the [Google Cloud Console](https://console.cloud.google.com/).
2.  Create a new project (e.g., `Neglected Email Tracker`).
3.  Go to **APIs & Services** > **Library**, search for **Gmail API**, and click **Enable**.
4.  Set up the **OAuth Consent Screen**:
    *   **User Type**: Select *External*.
    *   **App information**: Enter your application details.
    *   **Scopes**: Add the following scopes:
        *   `.../auth/gmail.modify` (to read/trash emails)
        *   `.../auth/userinfo.email` (to retrieve the email address)
    *   **Test Users**: Add your own Gmail address that you plan to log in with (since the app runs in Testing mode).
5.  Go to **Credentials** > **Create Credentials** > **OAuth client ID**:
    *   **Application Type**: *Web application*.
    *   **Authorized JavaScript origins**: `http://localhost:3000`
    *   **Authorized redirect URIs**: `http://localhost:3000/api/auth/callback`
6.  Click **Create** and copy your **Client ID** and **Client Secret**.

---

### 2. Environment Variables

Create a `.env` file in the root of the project:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID="your-google-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
APP_REDIRECT_URI="http://localhost:3000/api/auth/callback"

# Secret Encryption Key (Must be 64-character hex or a strong passphrase)
# If left blank in development, a fallback key is derived.
ENCRYPTION_KEY="your-secure-32-byte-equivalent-hex-key"

# Database Configuration (SQLite file path)
DATABASE_URL="file:./dev.db"
```

---

### 3. Database Initialization

Run the following commands to initialize the local SQLite database and sync it with the Prisma Schema:

```bash
# Push the schema changes directly to the dev.db SQLite file
npx prisma db push

# Generate the Prisma Client
npx prisma generate
```

---

### 4. Installation & Development

```bash
# Install dependencies
pnpm install

# Start the Nuxt development server
pnpm dev
```

Visit `http://localhost:3000` to access the application.

---

## 🔒 Security & Performance Features

### AES-256-GCM Token Encryption
Gmail tokens must never be stored as plain text. The application derives a 32-byte key from `ENCRYPTION_KEY` using Node's cryptographic scrypt algorithm. When tokens are stored, they are encrypted using **AES-256-GCM** and stored in the format:
`iv:ciphertext:authTag`
This protects your Google accounts even if the SQLite database file (`dev.db`) is leaked or accessed.

### CSRF Mitigation
During OAuth redirects, a cryptographically secure, random `oauth_state` token is generated and stored in a short-lived `HttpOnly` cookie. On redirect back from Google, this state is verified and deleted to prevent Cross-Site Request Forgery (CSRF).

### HttpOnly Cookies
Sessions are tracked using standard `session_token` mapping inside the database. The session cookie is served with `HttpOnly` and `SameSite: Lax` configuration, meaning client-side scripts cannot access it, mitigating XSS token extraction.

### Gmail API Capping
To ensure rapid page load times and avoid rate-limiting limits, the tracker caps queries to 500 emails for metrics calculation and 200 emails for purging.

---

## 📂 Project Directory Structure

```text
├── app/
│   ├── components/      # UI components (Buttons, Cards, Headers)
│   ├── composables/     # Shared logic (useLogin, useDashboard)
│   ├── middleware/      # Auth and Guest route protection middlewares
│   ├── pages/           # Pages (index.vue, dashboard.vue)
│   ├── types/           # App TypeScript interfaces
│   └── app.vue          # Core Vue Template entry point
├── prisma/
│   └── schema.prisma    # SQLite Schema definition
├── server/
│   ├── api/
│   │   ├── auth/        # Login, OAuth callback, Logout, Session endpoints
│   │   └── engine/      # Metrics fetch and Purge endpoints
│   └── utils/
│       ├── crypto.ts    # AES-256-GCM encryption helpers
│       ├── db.ts        # Prisma Client initializer
│       └── gmail.ts     # Google API & Token helper methods
├── nuxt.config.ts       # Nuxt Application configurations
├── package.json         # Dependencies & scripts
└── tsconfig.json        # TypeScript configuration
```
