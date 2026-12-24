# Password Manager

> **Please don't use this to store real passwords.** I built it as a concept and practice project, to see if I could do it. It has not been security audited. If you choose to use it anyway, you do so at your own risk, and I am not liable for any lost, leaked, or stolen data.

A simple full-stack password manager built with Node.js, Express, SQLite, and plain HTML, CSS, and JavaScript. You create an account, log in, and keep your passwords in an encrypted vault.

## Features

- Register and log in (bcrypt password hashing, JWT sessions that last 24 hours)
- Save, search, show, copy, and delete passwords
- Passwords are encrypted with AES-256-GCM before they reach the database
- Random password generator with adjustable length
- Animated home page, responsive layout, light and dark mode, and support for reduced motion

## Run it

You need Node.js 20.17 or newer.

```bash
npm install
cp .env.example .env
```

Open `.env` and fill in `JWT_SECRET` and `ENCRYPTION_KEY`. Run this once for each to get a random value:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then start it and open http://localhost:3000:

```bash
npm start
```

`npm run dev` restarts the server when a file changes, and `npm test` runs the tests.

Keep `ENCRYPTION_KEY` safe. If it changes, passwords saved with the old key can't be decrypted.

## How it works

1. **Log in:** the server compares your password with the stored bcrypt hash and returns a signed token.
2. **Every vault request:** `authMiddleware` checks that token and finds the user.
3. **Save:** the password is encrypted with a new random IV and stored as `iv:tag:encrypted`.
4. **Load:** only the rows that belong to that user are read, decrypted, and sent back.

## Project structure

```text
server.js        starts the app and connects the routes
database/        opens SQLite and creates the tables
models/          the SQL queries
routes/          the API: /api/auth and /api/passwords
middleware/      checks the login token
utils/           encryption and the password generator
public/          the website
test/            API tests
```

## Limits

One reason not to trust it with real passwords: the server holds the encryption key, so whoever controls the server could decrypt the vault. Commercial password managers encrypt on the user's device instead.
