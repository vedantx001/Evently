# Evently — Event Management & Ticket Booking Platform

Evently is a full-stack event management and ticket booking
platform that enables users to discover events, book tickets,
and manage their bookings, while providing administrators with
a centralized dashboard to manage events and monitor booking
activities.

The application is built using the MERN stack and follows
Test-Driven Development (TDD) practices for backend development,
with a focus on clean code, security, data consistency,
maintainability, and user experience.

---

## Live Demo

- **Frontend:** [Evently Live Application](https://evently-six-iota.vercel.app/)
- **Backend:** [Evently API](https://evently-t3gu.onrender.com)
- **Repository:** [GitHub Repository](https://github.com/vedantx001/Evently )

> The backend is hosted on Render. If the service is running
> on a free instance, the first request may take longer due
> to a cold start.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Admin Account Setup](#admin-account-setup)
- [Booking Mechanism](#booking-mechanism)
- [Testing and TDD](#testing-and-tdd)
- [Security](#security)
- [Screenshots](#screenshots)
- [Deployment](#deployment)
- [Known Limitations and Future Improvements](#known-limitations-and-future-improvements)
- [My AI Usage](#my-ai-usage)
- [Author](#author)

---

## Project Overview

Evently simplifies the process of discovering, organizing,
and booking events through a single platform.

The application supports two types of users:

### Regular Users

Users can explore upcoming events, search and filter events,
view event details, book available tickets, and manage their
booking history.

### Administrators

Administrators can create, update, and delete events, manage
ticket availability, and monitor platform statistics through
a dedicated admin dashboard.

The application is designed with particular attention to:

- Secure authentication and role-based authorization.
- Reliable ticket booking and cancellation.
- Prevention of ticket overbooking.
- Database consistency using MongoDB transactions.
- Test-driven backend development.
- Responsive and intuitive user interfaces.
- Production-ready deployment configuration.

---

## Features

### Authentication and Authorization

- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control for users and administrators.
- Protected frontend routes and backend API endpoints.
- Persistent authentication across page refreshes.

### Event Discovery

- Browse upcoming events.
- Search events by relevant keywords.
- Filter events by category.
- View detailed event information.
- Check ticket prices and available seats.
- Category-specific event images.
- Responsive event cards and layouts.

### Ticket Booking

- Book multiple tickets for an event.
- Real-time availability validation during booking.
- Server-side booking amount calculation.
- Atomic seat deduction to prevent overbooking.
- Booking confirmation with visual feedback.
- Booking history with status-based filtering.
- Booking cancellation and seat restoration.
- Booking ownership verification.

### Admin Dashboard

- View total registered users.
- View total, upcoming, and completed events.
- Monitor confirmed ticket bookings.
- View total confirmed booking value.
- View upcoming events and seat availability.

### Event Management

- Create new events.
- Update existing event details.
- Delete events.
- Add available seats.
- Search and manage events.
- Validate event information on the server.

### User Experience

- Responsive design for desktop and mobile devices.
- Consistent Indigo and Slate design system.
- Loading, empty, success, and error states.
- Booking confirmation animation.
- User-friendly forms and validation messages.
- Optimized category images.

---

## Technology Stack

### Frontend

| Technology | Purpose |
|------------|---------|
| React | User interface development |
| Vite | Development server and production build |
| Tailwind CSS | Styling and responsive design |
| React Router | Client-side routing |
| Axios | HTTP requests and API integration |
| Lucide React | Application icons |
| Context API | Authentication state management |

### Backend

| Technology | Purpose |
|------------|---------|
| Node.js | JavaScript runtime |
| Express.js | REST API development |
| MongoDB | NoSQL database |
| Mongoose | Database modeling and operations |
| JSON Web Token | Authentication |
| bcrypt | Password hashing |
| Helmet | HTTP security headers |
| express-rate-limit | API rate limiting |
| CORS | Cross-origin request configuration |

### Testing and Development

| Technology | Purpose |
|------------|---------|
| Jest | Unit and integration testing |
| Supertest | HTTP API testing |
| REST Client | Manual API testing |
| Nodemon | Backend development server |
| Git and GitHub | Version control |

### Deployment

| Platform | Purpose |
|----------|---------|
| Vercel | Frontend hosting |
| Render | Backend hosting |
| MongoDB Atlas | Cloud database |

---

## Application Architecture

Evently follows a client-server architecture with a clear
separation between frontend, backend, and database layers.

```mermaid
flowchart TD
    A[User / Administrator] --> B[React Frontend]
    B -->|REST API / HTTPS / JWT| C[Express Backend]
    C --> D[Authentication and Authorization Middleware]
    D --> E[Routes and Controllers]
    E --> F[Business Logic]
    F --> G[Mongoose Models]
    G --> H[(MongoDB Atlas)]
    H --> G
    G --> F
    F --> E
    E -->|JSON Response| B
```

### Frontend

The frontend handles user interactions, navigation,
authentication state, form validation, and communication
with the backend REST APIs.

### Backend

The backend handles authentication, authorization,
request validation, business logic, database operations,
and consistent API responses.

### Database

MongoDB stores application data in three primary collections:

| Collection | Description |
|------------|-------------|
| users | User accounts, hashed passwords, and roles |
| events | Event information, prices, and seat availability |
| bookings | Ticket bookings, booking amounts, and statuses |

MongoDB transactions are used for critical booking-related
operations to maintain data consistency.

### Project Structure

```text
Evently/
├── client/                  # React frontend
│   ├── public/
│   ├── src/
│   │   ├── assets/          # Images and static assets
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # Authentication state
│   │   ├── pages/           # Application pages
│   │   ├── services/        # API communication
│   │   └── utils/           # Utility functions
│   ├── vercel.json          # SPA routing configuration
│   └── package.json
│
├── server/                  # Express backend
│   ├── controllers/         # Request handling
│   ├── middleware/          # Authentication and middleware
│   ├── models/              # Mongoose schemas
│   ├── routes/              # REST API routes
│   ├── services/            # Business logic
│   ├── requests/            # Manual REST API requests
│   ├── tests/               # Automated backend tests
│   ├── app.js               # Express application
│   ├── server.js            # Server initialization
│   ├── .env.example
│   └── package.json
│
├── screenshots/             # Application screenshots
├── .gitignore
└── README.md
```

---

## Getting Started

Follow the instructions below to set up and run Evently
on your local machine.

### Prerequisites

Ensure the following tools are installed:

- Node.js 24.x
- npm
- Git
- MongoDB Atlas account or a MongoDB replica set
- A code editor such as Visual Studio Code

A MongoDB replica set is required because the application
uses transactions for booking-related operations.
MongoDB Atlas provides replica set support.

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Evently
```

### 2. Install Backend Dependencies

```bash
cd server
npm ci
```

### 3. Install Frontend Dependencies

Open another terminal from the project root:

```bash
cd client
npm ci
```

---

## Environment Variables

Environment variables are used to manage sensitive
information and environment-specific configurations.

### Backend Configuration

Create a `.env` file inside the `server` directory.

You can use the provided `.env.example` file as a reference.

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string
TEST_MONGO_URI=your_test_database_connection_string

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=24h

CLIENT_URL=http://localhost:5173

ADMIN_NAME=Evently Admin
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_secure_admin_password
```

### Backend Environment Variable Reference

| Variable | Description |
|----------|-------------|
| PORT | Backend server port |
| MONGO_URI | Main MongoDB connection string |
| TEST_MONGO_URI | Separate database used for automated tests |
| JWT_SECRET | Secret used to sign and verify JWTs |
| JWT_EXPIRES_IN | JWT expiration duration |
| CLIENT_URL | Allowed frontend origin for CORS |
| ADMIN_NAME | Name of the initial administrator |
| ADMIN_EMAIL | Email of the initial administrator |
| ADMIN_PASSWORD | Password of the initial administrator |

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Frontend Configuration

Create a `.env` file inside the `client` directory.

```env
VITE_API_URL=http://localhost:5000/api
```

### Important Notes

- Never commit `.env` files or actual credentials.
- Use different credentials for development and production.
- Use a separate database for automated testing.
- Never run automated tests against the production database.
- Ensure MongoDB network access permits connections from
  your development environment.
- Never store backend secrets in frontend environment
  variables.

---

## Running the Application

Both the backend and frontend must be running.

### Start the Backend

From the project root:

```bash
cd server
npm run dev
```

The backend will be available at:

```text
http://localhost:5000
```

To verify the server and database connection, visit:

```text
http://localhost:5000/
```

The health-check endpoint returns a successful response
when the server is running and MongoDB is connected.

### Start the Frontend

Open another terminal from the project root:

```bash
cd client
npm run dev
```

The frontend will be available at:

```text
http://localhost:5173
```

Open this URL in your browser to access Evently.

### Production Build

To generate the frontend production build:

```bash
cd client
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

---

## Admin Account Setup

Public registration creates regular user accounts.
Administrator accounts are created using the provided
admin seeding script.

### Step 1: Configure Admin Credentials

Set the following variables in `server/.env`:

```env
ADMIN_NAME=Evently Admin
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_secure_admin_password
```

### Step 2: Run the Admin Seed Script

```bash
cd server
npm run seed:admin
```

### Step 3: Login

Open the application and log in using the configured
administrator credentials.

After successful authentication, the administrator can
access the admin dashboard and event management features.

> Administrator credentials are intentionally excluded
> from this repository for security reasons.

---

## Booking Mechanism

Ticket booking is one of the core features of Evently.

The booking mechanism is designed to maintain consistency
between event availability and booking records, even when
multiple users attempt to book tickets concurrently.

### Booking Workflow

```mermaid
flowchart TD
    A[User selects an event] --> B[Select ticket quantity]
    B --> C[Submit booking request]
    C --> D[Authenticate user]
    D --> E[Validate event and ticket quantity]
    E --> F{Enough seats available?}
    F -->|No| G[Return booking error]
    F -->|Yes| H[Calculate total price on server]
    H --> I[MongoDB Transaction]
    I --> J[Atomically deduct available seats]
    J --> K[Create booking record]
    K --> L[Commit transaction]
    L --> M[Return booking confirmation]
```

### Booking Validation

Before confirming a booking, the backend validates:

- The user is authenticated.
- The event exists.
- The event is eligible for booking.
- The requested ticket quantity is valid.
- Sufficient seats are available.

The booking amount is calculated on the server using the
stored ticket price rather than trusting a price submitted
by the frontend.

### Preventing Overbooking

Atomic database updates ensure that seat availability is
checked when seats are deducted.

MongoDB transactions ensure that seat deduction and booking
creation succeed together. If an operation fails, the
transaction can be rolled back to prevent inconsistent data.

### Booking Cancellation

When a booking is cancelled:

1. The backend verifies booking ownership.
2. The current booking status is validated.
3. The booking is marked as cancelled.
4. The corresponding seats are restored.
5. The operations are performed transactionally.

This prevents repeated cancellations from incorrectly
increasing seat availability.

---

## Testing and TDD

The backend was developed using Test-Driven Development
(TDD) with Jest and Supertest.

The development process follows the Red-Green-Refactor
cycle.

```mermaid
flowchart LR
    A[RED: Write a failing test] --> B[GREEN: Implement functionality]
    B --> C[REFACTOR: Improve code]
    C --> A
```

### Red

Write tests describing the expected behavior before
implementing the corresponding functionality.

### Green

Implement the functionality required to make the tests pass.

### Refactor

Improve readability, remove unnecessary duplication,
and maintain clean code while ensuring existing tests
continue to pass.

Meaningful Git commits document the development process
and progression of the application.

### Test Coverage Areas

| Module | Testing Scope |
|--------|---------------|
| User Model | Schema validation and password protection |
| Event Model | Event schema validation |
| Booking Model | Booking schema validation |
| Authentication | Registration, login, and validation |
| Auth Middleware | JWT verification and authorization |
| Event Management | Event CRUD, search, and validation |
| Booking | Booking, cancellation, and seat availability |
| Admin Dashboard | Dashboard statistics and authorization |
| Security | CORS, rate limiting, headers, and error handling |

### Run All Backend Tests

Ensure `TEST_MONGO_URI` points to a dedicated test database.

```bash
cd server
npm test
```

### Final Test Results

| Metric | Result |
|--------|--------|
| Test suites | 9 passed |
| Total tests | 178 |
| Passed | 178 |
| Failed | 0 |
| Skipped | 0 |

The backend test suite includes unit and integration tests.

### Manual API Testing

The `server/requests/` directory contains REST Client
request files for manually testing:

- Authentication APIs.
- Event management APIs.
- Booking APIs.
- Admin dashboard APIs.

Replace the credential placeholders with your local
test credentials when executing requests.

### Frontend Verification

The frontend was verified through manual functional
testing, linting, and production build checks.

```bash
cd client
npm run lint
npm run build
```

Both linting and production build checks passed during
the final pre-deployment verification.

---

## Security

The application includes the following security measures:

| Security Measure | Implementation |
|------------------|----------------|
| Password protection | bcrypt password hashing |
| Authentication | Signed JWT tokens with expiration |
| Authorization | Role-based access control |
| Resource protection | Booking ownership verification |
| Password exposure prevention | Password hashes excluded from default queries |
| Input validation | Server-side field and length validation |
| Price manipulation prevention | Server-side booking amount calculation |
| Overbooking prevention | Atomic updates and MongoDB transactions |
| Brute-force protection | Authentication rate limiting |
| API abuse protection | General API rate limiting |
| HTTP security headers | Helmet middleware |
| Cross-origin configuration | Environment-based CORS allowlist |
| Error handling | Consistent JSON responses without exposed stack traces |
| Secret management | Environment variables and ignored `.env` files |
| Database readiness | Health-check endpoint |
| Server lifecycle | Graceful shutdown handling |

A pre-deployment security audit was conducted to identify
and address production configuration issues, dependency
advisories, exposed credentials, and potential
vulnerabilities.

At the time of final verification, npm audit reported
zero known vulnerabilities in production dependencies.

---

## Screenshots

### 1. Landing Page

The landing page introduces Evently and showcases
featured events and platform functionality.

![Landing Page](screenshots/landing-page.png)

### 2. Authentication

User registration and login interface.

![Login Page](screenshots/login-page.png)

### 3. Event Discovery

Browse upcoming events using search and category filters.

![Events Page](screenshots/events-page.png)

### 4. Event Details and Ticket Booking

View event information, ticket pricing, seat availability,
and book tickets.

![Event Details](screenshots/event-details.png)

### 5. Booking Confirmation

Visual confirmation displayed after a successful booking.

![Booking Confirmation](screenshots/booking-confirmation.png)

### 6. My Bookings

View booking history, filter bookings, and cancel
eligible bookings.

![My Bookings](screenshots/my-bookings.png)

### 7. Admin Dashboard

Overview of platform users, events, bookings,
confirmed booking value, and upcoming events.

![Admin Dashboard](screenshots/admin-dashboard.png)

### 8. Event Management

Administrator interface for creating, editing,
deleting, and managing events.

![Manage Events](screenshots/manage-events.png)

---

## Deployment

Evently is deployed using Vercel, Render, and MongoDB Atlas.

```mermaid
flowchart LR
    A[User Browser] <-->|HTTPS| B[Vercel - React]
    B <-->|REST API / JWT| C[Render - Express]
    C <-->|Mongoose / TLS| D[(MongoDB Atlas)]
```

### Backend — Render

| Configuration | Value |
|---------------|-------|
| Service Type | Web Service |
| Runtime | Node.js 24.x |
| Root Directory | server |
| Build Command | npm ci --omit=dev |
| Start Command | npm start |
| Health Check Path | / |

Required production environment variables:

```env
NODE_ENV=production
MONGO_URI=your_production_mongodb_uri
JWT_SECRET=your_production_jwt_secret
JWT_EXPIRES_IN=24h
CLIENT_URL=your_vercel_frontend_url
```

Render automatically provides the server port.

### Frontend — Vercel

| Configuration | Value |
|---------------|-------|
| Framework Preset | Vite |
| Root Directory | client |
| Install Command | npm ci |
| Build Command | npm run build |
| Output Directory | dist |

Required environment variable:

```env
VITE_API_URL=https://your-render-service.onrender.com/api
```

The `client/vercel.json` configuration enables client-side
routing and prevents 404 errors when refreshing application
routes.

### Database — MongoDB Atlas

MongoDB Atlas provides cloud database hosting and replica
set support for transactional database operations.

Database credentials are configured securely through
backend environment variables.

---

## Known Limitations and Future Improvements

The current application focuses on the core event management
and ticket booking requirements.

Potential future improvements include:

- Online payment gateway integration.
- Email notifications and booking confirmations.
- QR code-based event ticket verification.
- Idempotency keys for duplicate booking request protection.
- Enhanced analytics and reporting.
- Pagination for larger event and booking datasets.
- Automated frontend testing.
- Advanced token revocation and session management.
- Continuous integration and deployment pipelines.

These improvements can extend the application without
changing its core functionality.

---

## My AI Usage

AI-assisted development was used throughout the development
of Evently to improve productivity, explore implementation
approaches, identify potential issues, and maintain code
quality.

### AI Tools Used

- **ChatGPT:** Project planning, technical discussions,
  prompt preparation, architecture guidance, debugging
  assistance, security recommendations, and documentation.

- **Antigravity IDE:** AI-assisted code generation,
  implementation, test generation, refactoring,
  codebase analysis, and pre-deployment verification.

### How I Used AI

#### 1. Requirement Analysis and Planning

I used AI to help break down the project requirements
into smaller, manageable modules, including authentication,
event management, ticket booking, and the admin dashboard.

AI also helped explore implementation approaches and
organize the development workflow.

#### 2. Test-Driven Development

AI assisted in generating test scenarios and implementing
the Red-Green-Refactor workflow using Jest and Supertest.

This included identifying edge cases related to authentication,
authorization, booking validation, seat availability,
cancellation, and database consistency.

#### 3. Code Implementation

Antigravity assisted with generating and modifying portions
of the frontend and backend code.

I provided requirements, implementation constraints,
and feedback to guide the generated solutions toward
readable and maintainable code.

#### 4. UI Development

AI assisted in establishing the visual design system,
improving page layouts, creating category-specific images,
and refining the overall user experience.

The UI was improved iteratively through visual feedback
and targeted changes.

#### 5. Debugging and Refactoring

AI was used to analyze errors, suggest potential fixes,
identify duplicated logic, and improve code readability.

The development approach prioritized simple solutions
over unnecessary abstractions and architectural complexity.

#### 6. Security and Deployment

AI assisted in conducting a pre-deployment security audit,
identifying production readiness issues, and implementing
security improvements such as rate limiting, CORS
configuration, security headers, and safe error handling.

AI also provided guidance for deploying the application
using Render, Vercel, and MongoDB Atlas.

#### 7. Documentation

AI assisted in organizing and improving the README,
including project documentation, setup instructions,
testing details, and deployment configuration.

### My Role in the Development Process

I directed the development process by defining requirements,
selecting the technology stack, making implementation
decisions, providing feedback, and evaluating the generated
solutions.

I participated in manual API testing, frontend verification,
UI refinement, debugging, and deployment configuration.

AI-generated code and recommendations were evaluated
through automated tests, manual testing, and iterative
feedback rather than being treated as automatically correct.

### Example AI Prompt

The following is a representative prompt used during
the development process:

> Implement the ticket booking APIs using the existing
> MERN architecture. Follow the Red-Green-Refactor TDD
> workflow using Jest and Supertest. Validate ticket
> quantities and seat availability, prevent overbooking,
> calculate booking amounts on the server, and maintain
> database consistency. Keep the implementation simple,
> readable, and maintainable.

### Reflection on AI-Assisted Development

AI helped accelerate development and provided useful
guidance for testing, debugging, and security improvements.

However, AI-generated solutions can introduce unnecessary
complexity or incorrect assumptions. Clear instructions,
iterative feedback, testing, and verification remain
important parts of the development process.

This project demonstrates an AI-assisted development
workflow in which AI serves as a development tool while
the developer remains responsible for technical decisions,
validation, and the final application.

---

## Author

**Vedant Patel**

Final Year Computer Engineering Student

- GitHub: [GitHub Profile](https://github.com/vedantx001)
- LinkedIn: [LinkedIn Profile](https://www.linkedin.com/in/vedant-patell/)

---

Built as part of the Incubyte Software Development
Assessment using the MERN stack, Test-Driven Development,
and AI-assisted software engineering practices.