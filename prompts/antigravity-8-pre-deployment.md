Conversation Log
Evently — Pre-Deployment Fixes & Verification Report

All requested Phase A (Mandatory Fixes) and Phase B (Quality Improvements) have been implemented and verified against the local codebase and the evently_test database. No code was pushed to Git, no Git history was rewritten, no database records were deleted from production, and no credentials were rotated automatically.

1. Issues Resolved
Phase A — Mandatory Fixes
Scrubbed credentials & JWTs from tracked REST files: Replaced the hardcoded admin password, test user passwords, and signed JWTs across auth.rest, booking.rest, dashboard.rest, and event.rest with safe placeholders and REST Client response references ({{adminLogin.response.body.token}}, <ADMIN_PASSWORD>, etc.).
Added Vercel SPA rewrite configuration: Created vercel.json rewriting all non-file routes to /index.html so direct route navigation and browser refreshes work on Vercel.
Configured production-safe CORS: Updated app.js (createApp) to restrict origins to CLIENT_URL in production (allowing http://localhost:5173 and http://127.0.0.1:5173 in non-production, plus requests without an Origin header such as Render health checks) and reject disallowed origins with HTTP 403. Added CLIENT_URL to server/.env.example.
Configured rate limiting & Render proxy trust: Installed express-rate-limit, enabled app.set('trust proxy', 1) in app.js, and added rate limiters on /api/auth (25 requests / 15 min outside NODE_ENV=test) and /api (200 requests / 15 min outside NODE_ENV=test).
Added global JSON 404 and error-handling middleware: Added an unmatched-route 404 JSON handler and a 4-argument Express error handler in app.js returning structured JSON for malformed JSON payloads (400), CORS rejections (403), and unexpected failures (500 { message: 'Internal server error' } with no stack trace exposure).
Installed and configured Helmet: Added helmet in app.js to set standard HTTP security headers and hide X-Powered-By.
Guarded Windows DNS override & pinned Node 24: Restricted dns.setServers(['1.1.1.1', '8.8.8.8']) in server.js to process.platform === 'win32' with mongodb+srv://, and pinned "engines": { "node": ">=24.0.0 <25.0.0" } in package.json.
Prevented silent localhost API fallback in production: Updated api.js to throw an explicit error when import.meta.env.PROD is true and VITE_API_URL is missing.
Phase B — Quality Improvements
Excluded User.password by default: Added select: false on password in User.js and updated auth.test.js to verify default exclusion and explicit .select('+password') retrieval.
Added graceful shutdown & DB readiness health check: Added SIGTERM/SIGINT shutdown and Mongoose error/disconnected listeners in server.js, and updated GET / in app.js to return 200 when mongoose.connection.readyState === 1 and 503 when disconnected.
Added server-side string length validation: Added maxlength limits in User.js (name: 100, email: 254), Event.js (eventCode: 50, name: 150, venue: 250, category: 50), authController.js, and eventController.js (including max 100 chars on search parameters).
Fixed past-event details in My Bookings: Added GET /api/events/:id (protect) in eventRoutes.js and getEventById in eventController.js, and updated getEventById in eventService.js. Upcoming-only list/search behavior and past-event booking restrictions remain unchanged.
Clarified partial-failure handling when editing events: Updated EditEventPage.jsx so that if event details save via PUT /api/events/:id and POST /api/events/:id/add-seats subsequently fails, the admin receives an explicit partial-success error message rather than a generic update failure.
Compressed large images: Converted arts-image.png, business-image.png, and sports-image.png to 1344×756 JPEGs and re-encoded the existing JPEGs, reducing total image bundle size from ~10.26 MB to ~1.38 MB, and updated imports in getEventImage.js.
Removed unused code & added missing nodemon devDependency: Removed unused searchEvents from eventService.js and installed nodemon in server devDependencies.
Added root documentation: Created README.md covering local setup, environment variable placeholders, testing, and Render/Vercel/Atlas deployment instructions.
2. Files Created or Modified
Created
README.md
vercel.json
security.test.js
client/src/assets/images/arts-image.jpg, business-image.jpg, sports-image.jpg (replacing the .png originals)
Modified
Backend app & server: app.js, server.js, package.json, server/package-lock.json, server/.env.example
Backend models, routes, controllers: User.js, Event.js, eventRoutes.js, authController.js, eventController.js
Backend tests & REST files: auth.test.js, event.test.js, auth.rest, booking.rest, dashboard.rest, event.rest
Frontend: api.js, eventService.js, getEventImage.js, EventDetailsPage.jsx, EditEventPage.jsx, plus compressed design-workshop.jpg, hero-event.jpg, music-festival.jpg, and tech-summit.jpg (removed arts-image.png, business-image.png, sports-image.png).
3. Test, Build & Audit Results
Backend Jest + Supertest Suite (cd server && npm test against evently_test):
PASS — 9 test suites passed, 9 total | 178 tests passed, 0 failed, 0 skipped (49.005 s)
Includes security.test.js verifying Helmet headers, GET / 200/503 readiness, production CORS allow/block (403), rate limiting (429), malformed JSON (400), unknown route (404), and safe 500 error handling, plus all auth, event, booking, dashboard, middleware, and model suites.
Frontend Lint (cd client && npm run lint):
PASS — 0 warnings and 0 errors across 50 files.
Frontend Production Build (cd client && npm run build):
PASS — Built client/dist/ in 395 ms (2,337 modules transformed; compressed images 169.11 kB – 234.28 kB each).
Dependency Audits:
Client (npm audit and npm audit --omit=dev): found 0 vulnerabilities
Server production (npm audit --omit=dev): found 0 vulnerabilities
Server full (npm audit): 19 moderate vulnerabilities, all inside devDependencies (jest and nodemon transitive packages; 0 in production dependencies).
Working-Tree Secret Check: Verified server/requests/*.rest no longer contain the previously committed admin password or JWT tokens, and no stale .png image imports remain in client/src/.
4. Remaining Issues or Limitations
Git history still contains old commits with .rest credentials: Removing the secrets from the working tree cleans future commits, but prior commits in Git history still contain the previously committed admin password and JWTs until rotated/cleaned.
Deferred architectural items (excluded by scope):
No backend idempotency key for POST /api/events/:id/book (UI double-submit protection remains in BookingModal.jsx).
Stateless JWTs remain valid until JWT_EXPIRES_IN (24h) expires; localStorage is used for token storage.
dashboardController.js still aggregates confirmed bookings in memory.
EditEventPage.jsx runs updateEvent and addEventSeats as two sequential API calls (now clearly communicated to the admin if partial failure occurs).
server devDependencies (jest, nodemon) have 19 moderate audit advisories that do not affect production runtime.
5. Manual Credential Rotation Requirements

Before deploying to production, perform these manual rotations:

Generate a brand-new JWT_SECRET for Render (minimum 64 random hex/base64 characters) — this immediately invalidates all previously issued or committed JWTs.
Use a brand-new, strong ADMIN_PASSWORD when seeding the production administrator in MongoDB Atlas (do not reuse the password that was previously committed in server/requests/dashboard.rest).
Create a dedicated production MongoDB Atlas user with a fresh password and readWrite permissions scoped only to the evently database (separate from local/dev credentials if shared).
(Recommended if repository is public or shared) Clean the previous .rest commits from Git history using git filter-repo or BFG Repo-Cleaner before pushing, or rotate any local credentials that appeared in those files.
6. Final Required Environment Variables
Backend (Render)
NODE_ENV=production
MONGO_URI=<production_mongodb_atlas_uri_for_evently>
JWT_SECRET=<fresh_64_char_random_secret>
JWT_EXPIRES_IN=24h
CLIENT_URL=https://<your-vercel-app>.vercel.app
(Temporary for initial seed only) ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD
Frontend (Vercel)
VITE_API_URL=https://<your-render-service>.onrender.com/api
7. Exact Render and Vercel Deployment Configurations
Render (Backend Web Service)
Root Directory: server
Runtime: Node (>=24.0.0 <25.0.0, pinned in server/package.json)
Build Command: npm install
Start Command: npm start
Health-Check Path: /
Environment Variables: NODE_ENV, MONGO_URI, JWT_SECRET, JWT_EXPIRES_IN, CLIENT_URL
Vercel (Frontend Static Site)
Framework Preset: Vite
Root Directory: client
Install Command: npm install
Build Command: npm run build
Output Directory: dist
Routing: client/vercel.json
Environment Variables: VITE_API_URL
8. Remaining Manual Deployment Steps
Review git diff locally, commit the changes, and push to your Git repository (optionally scrubbing old .rest commits from history first if the repo is public).
Provision the clean production evently database, least-privilege readWrite user, and Network Access rules in MongoDB Atlas.
Create and deploy the Render backend service with NODE_ENV=production, MONGO_URI, a fresh JWT_SECRET, JWT_EXPIRES_IN=24h, and a placeholder CLIENT_URL; confirm GET / returns 200 with "database": "connected".
Run npm run seed:admin once against the production database using strong production admin credentials (and remove ADMIN_PASSWORD from Render env vars afterward).
Set VITE_API_URL in Vercel to https://<your-render-service>.onrender.com/api and deploy the frontend.
Update CLIENT_URL on Render to the exact live Vercel URL (https://<your-app>.vercel.app, no trailing slash) and let Render redeploy.
Run end-to-end smoke tests (landing page, direct /events refresh, register, login, booking, cancel booking, admin dashboard, and unauthorized route checks).
9. Final Deployment Readiness Status

Ready for deployment (pending manual credential rotation, environment variable setup, and the Render/Vercel/Atlas deployment steps listed above).