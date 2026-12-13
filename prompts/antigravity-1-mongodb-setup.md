## Project Context

I am building Evently, an Event Ticket Booking System, as a technical assessment for Incubyte using the MERN stack.

The project must follow strict Test-Driven Development (TDD), clean coding practices, and a genuine Red-Green-Refactor workflow.

I want simple, beginner-friendly, readable and maintainable code that I can confidently explain during a technical interview.

## Current Task

Write Jest tests for the three Mongoose models described below. This is the RED phase of TDD.

Use JavaScript with ES Modules (import/export).

### User Model

File: `server/models/User.js`

Fields:
- `_id`: MongoDB-generated ObjectId.
- `name`: Required, non-empty String, trimmed.
- `email`: Required, unique String, trimmed, lowercase, valid email format.
- `password`: Required String. Will contain the hashed password.
- `role`: String enum containing `user` and `admin`, defaulting to `user`.
- `createdAt` and `updatedAt`: Automatically managed using Mongoose timestamps.

### Event Model

File: `server/models/Event.js`

Fields:
- `_id`: MongoDB-generated ObjectId.
- `eventCode`: Required, unique, non-empty String, trimmed and uppercase.
- `name`: Required, non-empty String, trimmed.
- `venue`: Required, non-empty String, trimmed.
- `category`: Required, non-empty String, trimmed and lowercase.
- `dateTime`: Required Date representing the event starting time.
- `ticketPrice`: Required, finite, non-negative Number.
- `seatsAvailable`: Required, non-negative integer.
- `createdAt` and `updatedAt`: Automatically managed using Mongoose timestamps.

### Booking Model

File: `server/models/Booking.js`

Fields:
- `_id`: MongoDB-generated ObjectId.
- `user`: Required ObjectId referencing the User model.
- `event`: Required ObjectId referencing the Event model.
- `tickets`: Required positive integer, minimum 1.
- `totalPrice`: Required, finite, non-negative Number.
- `bookedAt`: Date, defaulting to the current date and time.
- `status`: String enum containing `confirmed` and `cancelled`, defaulting to `confirmed`.

### Testing Requirements

Create the following test files:
- `server/tests/models/User.test.js`
- `server/tests/models/Event.test.js`
- `server/tests/models/Booking.test.js`

Write meaningful tests covering:
- Valid documents.
- Missing required fields.
- Default values.
- Invalid enum values.
- Invalid email format.
- String normalization where applicable.
- Negative prices.
- Negative and fractional seat counts.
- Zero, negative and fractional ticket quantities.
- Invalid ObjectId values.

Use Mongoose's `validateSync()` or `validate()` wherever possible so that schema validation tests do not require a database connection.

Do not treat Mongoose's `unique: true` as a schema validator. Actual duplicate email and event code behaviour will be tested later through database integration tests.

### Coding Guidelines

- Use descriptive test names.
- Follow the Arrange-Act-Assert pattern.
- Avoid unnecessary mocking and abstractions.
- Use inline comments only wherever they meaningfully explain non-obvious logic.
- Keep the tests independent and easy to understand.
- Inspect the existing Jest configuration before making any changes.

### Strict Restrictions

- Do not implement the Mongoose schemas yet.
- Do not generate controllers, services, routes or middleware.
- Do not install unnecessary dependencies.
- Do not modify unrelated files.
- Do not automatically create Git commits.
- Do not proceed to the GREEN phase.

Explain the proposed tests before generating them. After generating the tests, stop and let me review and execute them.

I have created the three RED-phase Mongoose model test files using ES Modules (import/export) and @jest/globals:


  
User.test.js

  
Event.test.js

  
Booking.test.js

  
Notes Before You Execute Them

  
Jest ESM configuration: In package.json, "type": "module" is set and jest (^30.5.2) is installed, while there is currently no jest.config.* file and "scripts.test" is still "echo \"Error: no test specified\" && exit 1". I left package.json untouched per your instructions.

  
Running the tests: From c:\Evently\server in PowerShell, you can run Jest with ES Modules enabled using:
  
powershell
$env:NODE_OPTIONS='--experimental-vm-modules'; npx jest

  As expected in the RED phase, all three suites will fail because server/models/User.js, server/models/Event.js, and server/models/Booking.js have not been implemented yet.

  

Let me know once you have reviewed and run the tests, or when you are ready for the GREEN phase.

## Current Task: Implement Mongoose Models (GREEN Phase)

We have written the Jest tests for the User, Event and Booking models in the previous RED phase.

Now implement the minimum necessary Mongoose schemas to satisfy the existing tests and the previously agreed database design.

### File Locations

Create the following files:

- `server/models/User.js`
- `server/models/Event.js`
- `server/models/Booking.js`

### Implementation Requirements

- Use JavaScript with ES Modules.
- Use Mongoose Schema and model.
- Follow the previously defined fields, data types, validation rules, references and default values exactly.
- Use Mongoose built-in validators wherever possible.
- Use simple custom validators such as `Number.isInteger()` where integer validation is required.
- Configure unique indexes for user email and event code.
- Use `Date.now` for the default booking timestamp.
- Enable Mongoose timestamps for User and Event models.
- Use meaningful validation error messages.
- Use consistent naming conventions.
- Export each model using a default export.
- Include inline comments wherever necessary to explain non-obvious decisions.

### Separation of Concerns

Keep the models responsible only for database structure and schema-level validation.

Do not implement:
- Password hashing.
- JWT authentication.
- Booking price calculation.
- Seat deduction or restoration.
- Booking cancellation logic.
- Past-event booking validation.
- Database transactions.
- Authorization logic.

These will be implemented later in the appropriate backend layers using separate TDD cycles.

Do not add fields that were not previously agreed upon.

### Coding Guidelines

- Prioritize simplicity and readability.
- Avoid unnecessary schema methods, hooks, plugins and abstractions.
- Do not introduce dependencies beyond Mongoose.
- Do not modify unrelated files.
- Do not weaken or remove existing tests to make them pass.
- Do not automatically create Git commits.

### Expected Outcome

All existing model validation tests should pass.

After implementation:
1. Run the model test suite.
2. Report the test results.
3. Explain each model and its validation rules briefly.
4. Explain any important implementation decisions.
5. Stop and wait for my review before proceeding to refactoring or any other feature.

All three Mongoose models have been implemented for the GREEN phase, and the model test suite passes without modifying any test files or unrelated files.

Test Results

Executed npm test (node --experimental-vm-modules ./node_modules/jest/bin/jest.js) in c:\Evently\server:


  
Test Suites: 3 passed, 3 total (tests/models/User.test.js, tests/models/Event.test.js, tests/models/Booking.test.js)

  
Tests: 67 passed, 67 total

  
Time: 4.015 s

  
Note: Mongoose 9 logged deprecation warnings for Document.prototype.validateSync() (scheduled for removal in Mongoose 10 in favor of async validate()), which comes from the existing unit tests left untouched in this phase.

  
Implemented Models & Validation Rules

  

  

User.js


  

  
name: Required, trimmed String with minlength: 1 (so whitespace-only values are trimmed to "" and rejected).

  
email: Required, unique: true, trimmed, lowercase String validated with the regex /^[^\s@]+@[^\s@]+\.[^\s@]+$/.

  
password: Required String (left untrimmed and unhashed at the schema layer).

  
role: String enum restricted to ['user', 'admin'], defaulting to 'user'.

  
Schema options: { timestamps: true } to manage createdAt and updatedAt.

  

  

  

  

Event.js


  

  
eventCode: Required, unique: true, trimmed, uppercase String with minlength: 1.

  
name & venue: Required, trimmed Strings with minlength: 1.

  
category: Required, trimmed, lowercase String with minlength: 1.

  
dateTime: Required Date.

  
ticketPrice: Required Number with min: 0 and Number.isFinite validation.

  
seatsAvailable: Required Number with min: 0 and Number.isInteger validation.

  
Schema options: { timestamps: true } to manage createdAt and updatedAt.

  

  

  

  

Booking.js


  

  
user: Required ObjectId referencing 'User'.

  
event: Required ObjectId referencing 'Event'.

  
tickets: Required Number with min: 1 and Number.isInteger validation.

  
totalPrice: Required Number with min: 0 and Number.isFinite validation.

  
bookedAt: Date defaulting to Date.now.

  
status: String enum restricted to ['confirmed', 'cancelled'], defaulting to 'confirmed'.

  

  

  
Key Implementation Decisions

  
Finiteness & integer checks: Mongoose's Number type allows Infinity and -Infinity, so Number.isFinite is used on ticketPrice and totalPrice, while Number.isInteger is used on seatsAvailable and tickets (which rejects decimals as well as Infinity and NaN).

  
Non-empty trimmed strings: Applying trim: true before validation converts whitespace-only strings ("   ") into "", which fails required and minlength: 1 consistently without extra custom validators.

  
Date.now function reference: bookedAt passes Date.now by reference (rather than calling Date.now()) so each document receives its own instantiation timestamp.

  
Unique constraints: unique: true is declared on User.email and Event.eventCode to configure MongoDB unique indexes while keeping duplicate-key handling in integration tests/service layers.

  
No hooks or business logic: Password hashing, ticket pricing, seat updates, and authorization remain outside the models.

  
Waiting for your review before refactoring (e.g., if you want to switch tests from validateSync() to async validate() or extract shared validators) or moving to the next TDD cycle.



## Current Task: Authentication Code Review and Refactoring

The JWT authentication implementation is complete, and all tests are passing.

Review the authentication controllers, routes, middleware, utilities and tests for readability, maintainability and security.

Focus on:
- Meaningful variable and function names.
- Unnecessary code duplication.
- Consistent error responses.
- Simple input validation.
- Proper separation of concerns.
- Unnecessary nested conditions.
- Password hash exposure.
- JWT verification correctness.
- Privilege escalation vulnerabilities.
- Meaningful inline comments.

Keep the code beginner-friendly.

Do not introduce unnecessary abstractions, additional dependencies, new features or complicated design patterns.

First explain the proposed refactoring changes and why they are beneficial. Wait for my approval before modifying code.

After approved changes, run the complete test suite and verify that existing behaviour remains unchanged.

Do not automatically create Git commits.

If no meaningful refactoring is necessary, explicitly say so rather than forcing unnecessary changes.
Authentication Code Review

I reviewed authController.js, authRoutes.js, authMiddleware.js, generateToken.js, app.js, auth.test.js, and authMiddleware.test.js.

Overall, no major refactoring is necessary: the code is already flat, beginner-friendly, well-separated, and secure:


  
Naming & readability: Functions (registerUser, loginUser, protect, adminOnly, generateToken, formatSafeUser, validateAndNormalizeEmail) and constants (SALT_ROUNDS, MIN_PASSWORD_LENGTH, MAX_BCRYPT_BYTES) are descriptive and self-explanatory.

  
Control flow & nesting: Controllers and middleware use early returns inside single-level try/catch blocks with no unnecessary nested conditions.

  
Duplication & separation of concerns: Routes, controllers, middleware, and JWT generation are cleanly separated, and email validation/normalization plus safe user formatting are shared via helpers in authController.js.

  
Error consistency: All error responses follow { "message": "..." } across 400, 401, 403, 409, and 500, without leaking stack traces or internals.

  
Security checks:
  
  

  
registerUser forces role: 'user', hashes with 10 salt rounds, rejects passwords exceeding bcrypt's 72-byte limit via Buffer.byteLength, and handles 11000 race conditions.

  
loginUser explicitly selects +password, returns "Invalid email or password" for both missing users and wrong passwords, and returns formatSafeUser(user) so password hashes are never exposed.

  
generateToken and protect enforce HS256 (algorithm: 'HS256' / algorithms: ['HS256']) and validate userId and role ('user' or 'admin').

  
adminOnly returns 401 when req.user is absent and 403 for non-admin roles.

  

  
Optional Minor Refactoring Proposal

Only one small readability improvement is worth considering in authMiddleware.js:


  
Destructure the Authorization header and extract payload validation in protect:
  
  

  
Replace parts[0] / parts[1] indexing with const [scheme, token] = authHeader.split(' '); (or a small extractBearerToken helper).

  
Extract the multi-condition payload check into a small isValidTokenPayload(decoded) helper using a VALID_ROLES = new Set(['user', 'admin']) set.

  
Why it helps: Eliminates array index lookups (parts[1]) and breaks up the 6-line if (...) condition in protect, making the middleware easier to read at a glance while keeping runtime behavior identical.

  

  

No changes have been made yet. Would you like me to apply this small cleanup to authMiddleware.js and re-run the test suite, or leave the implementation as-is?

## Current Task: Admin Account Setup and Manual Authentication Testing

The Evently authentication APIs and middleware are implemented, and all automated tests are passing.

Now prepare a simple administrator seed script and a REST Client file for manual API testing.

### 1. Admin Seed Script

Create `server/scripts/seedAdmin.js`.

Requirements:
- Load environment variables.
- Connect to the application's MongoDB database.
- Read ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD from environment variables.
- Validate the supplied administrator details.
- Normalize the email.
- Hash the password using bcrypt with 10 salt rounds.
- Create an account with role "admin".
- If the email already belongs to an administrator, report that the administrator already exists.
- If the email belongs to a regular user, report a conflict without silently promoting that user.
- Close the MongoDB connection after execution.
- Do not hardcode or print administrator passwords.
- Add an npm script named seed:admin.
- Add placeholder admin environment variables to .env.example.

### 2. REST Client File

Create `server/requests/auth.rest`.

Use the REST Client extension's HTTP request format.

Include a baseUrl variable and clearly separated requests for:

1. Successful user registration.
2. Duplicate email registration.
3. Registration with missing required fields.
4. Registration with invalid email.
5. Registration with a short password.
6. Registration with role "admin" to verify privilege escalation prevention.
7. Successful user login.
8. Login with an incorrect password.
9. Login with a nonexistent email.
10. Login with missing credentials.
11. Administrator login using placeholder credentials.

Use named requests where appropriate so that the returned JWT can be referenced later when manually testing protected Event and Booking APIs.

Use dummy development credentials only.

Do not include actual database credentials, administrator passwords or JWT secrets in committed files.

### Coding Guidelines

- Use JavaScript ES Modules.
- Keep the seed script simple and understandable.
- Include meaningful inline comments where necessary.
- Do not introduce additional dependencies.
- Do not modify the existing authentication functionality.
- Do not automatically execute the seed script.
- Do not automatically create Git commits.

Explain how to execute the seed script and manually send the REST Client requests. Stop and let me perform the manual verification.

Created the administrator seed script and REST Client file without executing the seed script or modifying any authentication code.

Created and Updated Files

  
seedAdmin.js — Loads .env, validates ADMIN_NAME, ADMIN_EMAIL (normalized to lowercase), and ADMIN_PASSWORD (at least 8 characters and at most 72 UTF-8 bytes) before connecting via db.js, hashes the password with bcrypt (10 salt rounds), creates a role: 'admin' user, reports if an admin already exists, exits with a conflict error (process.exitCode = 1) without promoting an existing non-admin user, never logs passwords, and closes Mongoose in finally.

  
package.json — Added "seed:admin": "node scripts/seedAdmin.js".

  
.env.example — Added ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD placeholder entries.

  
auth.rest — Added all 11 manual REST Client requests using @baseUrl = http://localhost:5000 and dummy credentials, with # @name userLogin and # @name adminLogin so returned JWTs can be referenced as {{userLogin.response.body.token}} and {{adminLogin.response.body.token}}.

  

Verified node --check c:\Evently\server\scripts\seedAdmin.js passed and npm --prefix c:\Evently\server test still passes (5 suites, 104 tests).

How to Run the Admin Seed Script

  
Add your local/development admin variables to server/.env (using the keys shown in server/.env.example):
  
  

  
ADMIN_NAME

  
ADMIN_EMAIL

  
ADMIN_PASSWORD (at least 8 characters, max 72 UTF-8 bytes)

  

  
From c:\Evently\server, run:
  
powershell
npm run seed:admin

  

  
How to Run Manual Tests with auth.rest

  
Install the REST Client extension (humao.rest-client) in VS Code if not already installed.

  
Start the backend server from c:\Evently\server:
  
powershell
npm run dev

  

  
Open auth.rest and click Send Request above each ### block in order:
  
  

  
Requests 1–6 exercise POST /api/auth/register (valid signup, duplicate email 409, missing fields 400, invalid email 400, short password 400, and role: "admin" ignored -> role: "user").

  
Requests 7–10 exercise POST /api/auth/login (valid user login 200 returning a JWT, wrong password 401, nonexistent email 401, missing password 400).

  
Request 11 tests admin login; before sending it, update its body email and password temporarily in your editor (without committing real credentials) to match what you seeded in server/.env.

  

  
After sending userLogin (request 7) or adminLogin (request 11), subsequent requests can reference the captured JWT via:
  
http
Authorization: Bearer {{userLogin.response.body.token}}

  or
  
http
Authorization: Bearer {{adminLogin.response.body.token}}

  

  

Stopping here for your manual verification.

I can't login in test-11 even though i type the same credential as per my .env file

test-11 is failing because the administrator account does not exist in MongoDB yet (Admins in DB: [], User matching ADMIN_EMAIL: null) — seedAdmin.js has not been executed yet, so POST /api/auth/login cannot find admin@evently.local and returns 401.

How to Fix

  
From c:\Evently\server, run the admin seed script:
  
powershell
npm run seed:admin

  You should see:
Administrator account created: admin@evently.local (role: admin)

  
Re-send request 11 (adminLogin) in auth.rest.

  
Before committing auth.rest to Git, remember to replace the password on line 108 back with a dummy placeholder so your actual .env admin password is not committed.