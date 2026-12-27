# Chat Test

Technical assignment: a chat with channels and messages (text + Base64 images), polling, client-side message expiration, and unread counts via SQL.

**Stack:**
- Backend: Node.js 20+, TypeScript, Ts.ED, PostgreSQL (raw SQL, no ORM)
- Frontend: Angular 20 (standalone, zoneless), Vite (via `@angular/build:application`), Bootstrap 5 (SCSS)

---

## Requirements

- **Node.js 20.19+** (required for Angular 20)
- **npm 10+**
- **PostgreSQL 14+** (running locally or reachable over the network)
- **Git**

---

## 1. Clone the repository

```bash
git clone https://github.com/AntoninaSkorina/chat-test
cd chat-test
```

---

## 2. Database

Create an empty database and load `seed.sql`:

```bash
createdb chat_test
psql -d chat_test -f seed.sql
```

> `seed.sql` creates the `channels`, `messages`, and `message_reads` tables and fills them with sample data. Reloading the file replaces existing rows. Message expiration times are calculated from the moment you load the file — some messages expire after only a few minutes.

---

## 3. Backend

### 3.1. Install dependencies

```bash
cd backend
npm install
```

### 3.2. Create `.env`

Copy `.env.test` and replace the connection parameters with your own:

```bash
cp .env.test .env
```

Open `.env` and set your values:

```env
PORT=3000
DATABASE_URL=postgresql://<user>:<password>@localhost:5432/chat_test
NODE_ENV=development
```

### 3.3. Run

```bash
npm start
```

The backend starts on `http://localhost:3000` (or the port from `PORT`).

### 3.4. Linting and formatting

```bash
npm run lint
npm run lint:fix
npm run format
```

### 3.5. Tests

```bash
npm test
```

---

## 4. Frontend

### 4.1. Install dependencies

```bash
cd frontend
npm install
```

### 4.2. Start the dev server (Vite)

```bash
npm start
```

Open `http://localhost:4200`.

> The Angular 20 dev server runs on Vite with HMR. Make sure the backend is running on `http://localhost:3000` (port can be changed in backend/.env file) — the frontend calls it at that address (see `proxy.conf.json`).

### 4.3. Production build

```bash
npm run build
```

Output goes to `dist/chat-test-frontend/`. The build uses esbuild via `@angular/build:application`.

### 4.4. Linting and formatting

```bash
npm run lint
npm run format
```

### 4.5. Tests

```bash
npm run test
```

> By default Karma + Jasmine runs in headless mode (if ChromeHeadless is configured). For a one-off run without watch:
> ```bash
> npm run test:headless
> ```

---

## 5. Verifying the app

1. Make sure the backend is running (`http://localhost:3000`).
2. Make sure the frontend is running (`http://localhost:4200`).
3. Open the page — you should see the channel list with unread counts and a preview of the latest message.
4. Select a channel — active messages (text and images) are shown.
5. **Polling check:** insert a new message into the database:
   ```sql
   INSERT INTO messages (channel_id, content, type, created_at, expires_at)
   VALUES (1, 'New message', 'text', NOW(), NOW() + INTERVAL '5 minutes');
   ```
   The message appears on the page within 3 seconds.
6. **Expiration check:** wait for a message with a short `expires_at` to disappear from the screen — this happens locally, even if you stop the backend.

---

## 6 Project structure

```
chat-test/
├── backend/                                # Ts.ED + TypeScript + PostgreSQL (raw SQL)
│   ├── src/
│   │   ├── controllers/
│   │   │   └── channels.controller.ts      # REST endpoints: channels, messages
│   │   ├── services/
│   │   │   └── channels.service.ts         # SQL queries via pg.Pool
│   │   ├── server.ts                       # Ts.ED configuration
│   │   └── index.ts                        # Bootstrap entry point
│   ├── .env                                # Local config (created from .env.test, not committed)
│   ├── .env.test                           # Test/dev template
│   ├── eslint.config.js                    # ESLint config (backend)
│   ├── .prettierrc                         # Prettier config (backend)
│   ├── jest.config.js                      # Jest config
│   ├── package.json
│   └── tsconfig.json
├── frontend/                               # Angular 20 + Vite + Bootstrap 5 (SCSS)
│   ├── src/
│   │   ├── app/
│   │   │   ├── api.service.ts              # HTTP client + typed models
│   │   │   ├── app.component.ts            # Root standalone component
│   │   │   ├── channel-list/
│   │   │   │   ├── channel-list.component.ts
│   │   │   │   ├── channel-list.component.html
│   │   │   │   ├── channel-list.component.scss
│   │   │   │   └── channel-list.component.spec.ts
│   │   │   ├── message-list/
│   │   │   │   ├── message-list.component.ts
│   │   │   │   ├── message-list.component.html
│   │   │   │   ├── message-list.component.scss
│   │   │   │   └── message-list.component.spec.ts
│   │   │   └── pipes/
│   │   │       └── is-base64-image.pipe.ts # Base64 image validation
│   │   ├── index.html
│   │   ├── main.ts                         # Bootstrap + providers (zoneless)
│   │   └── styles.scss                     # Bootstrap SCSS import + custom styles
│   ├── proxy.conf.json                     # Vite dev proxy → backend
│   ├── angular.json                        # Builders, proxy, styles, fileReplacements

│   ├── .env.development              # Dev config (apiUrl: '/api')
│   └── .env.production               # Prod config (apiUrl: '...') not in git -> add on server
│   ├── .eslintrc.json
│   ├── .prettierrc
│   ├── package.json
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   └── tsconfig.spec.json
├── seed.sql                                # Sample data (provided, not modified)
├── .gitignore
├── README.md
└── NOTES.md                                # Assumptions, changes, weakest part
```

---

## 7. Troubleshooting

- **`psql: error: connection to server failed`** — check that PostgreSQL is running and `DATABASE_URL` in `.env` is correct.
- **Angular CLI complains about the Node version** — upgrade Node to 20.19+.
- **CORS errors** — make sure the backend is running on `http://localhost:3000` and `cors()` is enabled in `Server.ts`.
- **Messages do not disappear** — check that `expires_at` in the database is in the future; the client filters by `new Date(expires_at).getTime() > Date.now()`.