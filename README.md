# Tax Magic – Client Portal (MERN + MUI)

## Run
```bash
# API
cd server && cp .env.example .env   # fill in Mongo, JWT secret, Cloudinary, SMTP
npm install && npm run dev          # creates the admin from ADMIN_EMAIL / ADMIN_PASSWORD on first start

# Web app
cd client && cp .env.example .env
npm install && npm run dev          # http://localhost:5173
```
Requires Node 18+ and MongoDB.

## Flow
1. A visitor submits **Request access** (no password) -> status `pending`.
2. Admin clicks **Approve** -> a random temporary password is generated, hashed (bcrypt, 12 rounds) and emailed.
3. First login forces a password change. **Deny/Revoke** blocks login and ends existing sessions on their next request.
4. Each client gets a Cloudinary folder `taxmagic/clients/<id>`. Files are stored as `authenticated` (no public URL) and opened through signed links after an ownership check.
5. Messages are stored in MongoDB and pushed over Socket.IO (JWT-authenticated; one room per client plus an admin room).

## Security in place
Helmet, CORS allow-list, auth rate limiting, NoSQL-injection sanitizing, JWT with expiry, role middleware on every route, per-request approval check, file type and size whitelist, password strength rules.
Before production: serve over HTTPS, use a strong JWT_SECRET, consider httpOnly-cookie tokens, and add audit logging and a password-reset flow.
