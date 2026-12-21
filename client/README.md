# Teach the Bot client

## Run locally

Use a Node.js version supported by the installed Vite release. From this directory:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite.

Create `client/.env.local` with the API URL before starting Vite:

```env
VITE_API_URL=http://localhost:5000
```

The topic picker creates an authenticated session and opens `/chat`. Log in
before choosing a topic; the client does not yet include login or signup pages.
The chat sends messages with the session ID and includes the auth cookie.

## Checks

```sh
npm run lint
npm run build
```
