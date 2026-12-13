Evently Frontend — Phase 2, Stage 1: Authentication UI
We have completed the frontend setup and landing page of Evently using React, Vite, Tailwind CSS and Lucide React.
The backend authentication APIs are already implemented. We will now build the authentication pages in two stages:
Stage 1: Login and registration UI with client-side form validation and navigation.
Stage 2: Backend API integration and authentication management.
For now, implement Stage 1 only.
1. Development Guidelines
Before implementing anything, inspect the existing client folder, routing configuration, reusable UI components, landing page and global index.css.
Also inspect the existing backend authentication validation rules and user model in read-only mode so that frontend validation remains consistent with backend requirements.
Follow these guidelines:
Use React functional components and Tailwind CSS.
Keep the code simple, readable, beginner-friendly and maintainable.
Divide the implementation into proper manageable components and files.
Add meaningful inline comments explaining important logic.
Avoid unnecessary custom hooks, effects, complex states and abstraction layers.
Use simple controlled form inputs with useState.
Use Lucide React for icons.
Reuse existing UI components wherever possible.
Do not install unnecessary dependencies.
Do not implement frontend tests.
Do not modify backend files.
Do not integrate backend APIs in this stage.
Do not use mock users, mock credentials or simulated authentication.
Make both pages fully responsive across mobile, tablet and desktop.
2. Global Design System
Follow the existing global design system configured in src/index.css.
Brand and base colors:
Primary: #4F46E5
Secondary: #818CF8
Background: #F8FAFC
Surface: #FFFFFF
Text: #0F172A
Utility and interaction colors:
Muted: #64748B
Border: #E2E8F0
Success: #16A34A
Error: #DC2626
Warning: #D97706
Primary hover: #4338CA
Primary light: #E0E7FF
Design conventions:
Font: Inter
Button radius: rounded-button
Card radius: rounded-card
Card shadow: shadow-card
Transitions: 200ms
Icons: Lucide React
Theme: Light mode only
Use existing semantic Tailwind classes such as bg-primary, bg-surface, text-text, text-muted, border-border and text-error.
Do not hardcode hex colors, border radius values or shadows inside components.
Keep the design consistent with the existing landing page.
3. Shared Authentication Layout
Create a reusable AuthLayout component shared by the Login and Register pages.
Use a modern, professional split-screen authentication layout.
Desktop layout
Left section:
Primary indigo background.
Evently logo and brand name consistent with the landing page.
Attractive event-related visual or simple ticket-themed illustration.
Page-specific headline and short description.
Minimal decorative elements using existing brand colors.
Brand tagline: "Discover. Connect. Experience."
Right section:
White surface.
Back to Home link with an ArrowLeft icon.
Centered authentication form with a comfortable maximum width.
Clear heading and supporting description.
Proper spacing between form fields.
Full-width primary submit button.
Navigation link to the other authentication page.
Mobile and tablet layout
Hide the large decorative branding panel on smaller screens.
Display a compact Evently logo above the form.
Use a single-column layout.
Maintain comfortable horizontal padding.
Allow natural vertical scrolling, especially on the registration page.
Avoid horizontal overflow.
Do not include the full landing page navbar and footer on authentication pages. Use a dedicated, distraction-free authentication layout.
Avoid excessive gradients, glassmorphism, heavy shadows and complex animations.
4. Login Page
Route: /login
Heading:
"Welcome back!"
Supporting description:
"Sign in to continue to Evently."
Form fields
Email address
Input type: email
Placeholder: [you@example.com](mailto:you@example.com)
Icon: Mail
Required
Password
Input type: password
Placeholder: Enter your password
Icon: Lock
Required
Include show/hide password functionality using Eye and EyeOff icons.
Submit button
Text: "Sign in"
Use the primary button styling and full width.
Navigation
Below the form, display:
"Don't have an account? Create account"
The Create account link should navigate to /register.
The Back to Home link should navigate to /.
Client-side validation
Email is required.
Email must have a valid format.
Password is required.
Display clear inline validation messages below the relevant fields.
Apply the global error color to invalid field borders and messages.
Do not enforce registration password complexity rules during login.
Prevent form submission when validation fails.
For valid submissions, prevent the default form submission and leave a clear TODO comment indicating where the backend login API will be integrated in Stage 2.
Do not display fake login success messages, redirect users as if authenticated or store fake authentication tokens.
5. Register Page
Route: /register
Heading:
"Create your account"
Supporting description:
"Get started with Evently today."
Form fields
Full name
Input type: text
Placeholder: Enter your name
Icon: User
Required
Email address
Input type: email
Placeholder: [you@example.com](mailto:you@example.com)
Icon: Mail
Required
Password
Input type: password
Placeholder: Create a password
Icon: Lock
Required
Include show/hide password functionality.
Confirm password
Input type: password
Placeholder: Confirm your password
Icon: Lock
Required
Include show/hide password functionality.
Submit button
Text: "Create account"
Use the primary button styling and full width.
Navigation
Below the form, display:
"Already have an account? Sign in"
The Sign in link should navigate to /login.
The Back to Home link should navigate to /.
Client-side validation
Name is required and must not contain only whitespace.
Email is required and must have a valid format.
Password is required.
Password must satisfy the existing backend password validation rules.
Confirm password is required.
Password and confirm password must match.
Display clear inline error messages below the corresponding fields.
Display a short password requirement hint consistent with the backend.
Prevent submission when validation fails.
Use the existing backend validation rules rather than inventing additional password restrictions.
Confirm password is only a frontend validation field and should not become part of the backend registration payload unless the existing API explicitly requires it.
Do not include a role selection field. Public registration must not allow users to register themselves as administrators.
For valid submissions, prevent the default form submission and leave a clear TODO comment indicating where the backend registration API will be integrated in Stage 2.
Do not simulate successful registration or authentication.
6. Reusable Form Components
Create a simple reusable Input component if one does not already exist.
It should support the necessary props:
label
name
type
value
onChange
placeholder
error
icon
required
Standard input attributes
Include:
Properly associated label and input.
Consistent input height and padding.
Global border and radius styling.
Primary-colored focus state.
Error-colored border when invalid.
Inline error message.
Optional leading icon.
Create a reusable PasswordInput component that uses the shared Input component where practical.
It should support:
Password visibility toggle.
Eye and EyeOff icons.
Accessible show/hide password button.
Independent password visibility for each password field.
Toggle button with type="button" to prevent accidental form submission.
Reuse the existing Button component for form submission.
Avoid building an overly generic form system or dynamic form generator.
7. Form State Management
Keep state management straightforward.
For each page, use:
A formData state object containing the form field values.
An errors state object containing validation messages.
A simple handleChange function.
A simple validateForm function.
A handleSubmit function.
Keep password visibility state inside the PasswordInput component.
Perform validation on form submission and clear the relevant field error when the user corrects or edits that field.
Do not use React Hook Form, Formik, Yup, Zod, Redux or Context API for this stage.
Do not add unnecessary useEffect, useMemo or useCallback hooks.
8. Folder and File Structure
Follow the existing client structure and organize the new implementation approximately as follows:
client/ └── src/ ├── assets/ │ └── images/ ├── components/ │ ├── layout/ │ │ ├── Navbar.jsx │ │ ├── Footer.jsx │ │ └── AuthLayout.jsx │ ├── landing/ │ ├── events/ │ └── ui/ │ ├── Button.jsx │ ├── Input.jsx │ └── PasswordInput.jsx ├── data/ │ └── mockEvents.js ├── pages/ │ ├── LandingPage.jsx │ ├── LoginPage.jsx │ └── RegisterPage.jsx ├── App.jsx ├── main.jsx └── index.css
Adapt this structure to the existing project instead of unnecessarily reorganizing working files.
Reuse existing components and remove temporary login/register route placeholders if present.
Do not create separate files for trivial logic or unnecessary empty folders.
9. Routing and Navigation
Reuse the existing React Router configuration.
Ensure the following routes work:
/ — Landing page
/login — Login page
/register — Register page
Connect the existing landing page navigation:
Navbar Login button → /login
Navbar Register button → /register
Hero Get Started button → /register
Footer Login link → /login
Footer Register link → /register
Connect authentication page navigation:
Login Create account link → /register
Register Sign in link → /login
Back to Home link → /
Use React Router Link or NavLink for internal navigation.
Ensure navigation does not cause unnecessary full-page reloads.
Do not modify unrelated routes or implement protected routes in this stage.
10. Accessibility and Real-World Form Behaviour
Use semantic form elements.
Associate every input with a proper label.
Use meaningful input names and IDs.
Use appropriate autocomplete attributes:
Name: name
Email: email
Login password: current-password
Registration password: new-password
Confirm password: new-password
Support form submission using the Enter key.
Maintain visible keyboard focus indicators.
Provide accessible labels for icon-only buttons.
Use aria-invalid and aria-describedby where appropriate for validation errors.
Ensure error messages are understandable and not communicated through color alone.
Maintain readable contrast and comfortable touch targets.
Never log passwords or sensitive form data to the console.
11. Scope Restrictions
Do not implement any of the following in this stage:
Backend API integration.
Authentication context.
JWT or cookie management.
Local storage authentication.
Protected routes.
Role-based redirects.
Mock authentication.
Google or GitHub login.
Forgot password or reset password functionality.
Email verification.
Remember me functionality.
OTP authentication.
Frontend tests.
Additional pages.
Do not display non-functional authentication features merely for visual appearance.
Focus on building realistic, polished authentication pages that are ready for backend integration.
12. Implementation and Verification
First inspect the existing codebase, then implement the authentication UI.
After implementation:
Verify that the application builds successfully.
Verify that all imports are correct.
Verify navigation between the landing, login and register pages.
Manually verify empty form validation.
Verify invalid email validation.
Verify password requirement validation.
Verify password mismatch validation.
Verify show/hide password functionality.
Verify responsive layouts across mobile, tablet and desktop using available browser tools.
Check for console errors and layout issues.
Ensure global design tokens are consistently used.
Ensure no backend requests or simulated authentication are performed.
Do not claim browser verification if browser tools are unavailable.
Finally, provide a concise summary of:
Files created.
Files modified.
Reusable components implemented.
Validation rules implemented.
Build and manual verification results.
Known limitations.
Keep the implementation simple enough for a junior developer to understand, explain and modify during a live pair-programming interview.
Stop after completing Stage 1. Do not proceed with backend integration until explicitly instructed.
Proceed with the implementation.

Running browser verification on http://localhost:5173/ for the Login and Register pages. Waiting for the results.

Stage 1 (Authentication UI and client-side validation) for Evently has been implemented. Backend API integration has not been added, and no backend files were modified.

Files Created

  
Input.jsx — Reusable form input supporting label, name, type, value, onChange, placeholder, error, hint, icon, rightElement, required, aria-invalid, aria-describedby, and semantic error styling with an AlertCircle icon.

  
PasswordInput.jsx — Built on Input with an independent useState visibility toggle (Eye / EyeOff, type="button", accessible aria-label and aria-pressed).

  
AuthLayout.jsx — Distraction-free split-screen layout for desktop (bg-primary branding panel with Evently logo, featured event preview card, page-specific headline/description, and "Discover. Connect. Experience." tagline) and single-column white surface for mobile/tablet (compact logo, Back to Home link with ArrowLeft, centered form container).

  
LoginPage.jsx — /login page with controlled formData / errors state, Mail and PasswordInput fields (autoComplete="email" and "current-password"), "Sign in" submit button, /register navigation link, and a Stage 2 TODO comment on valid submission.

  
RegisterPage.jsx — /register page with controlled formData / errors state, User, Mail, and two independent PasswordInput fields (autoComplete="name", "email", "new-password"), backend-aligned password hint, "Create account" submit button, /login navigation link, and a Stage 2 TODO comment on valid submission.

  
Files Modified

  
App.jsx — Replaced the temporary /login and /register placeholder routes with <LoginPage /> and <RegisterPage /> while keeping the remaining routes unchanged.

  
Reusable Components Implemented

  
Input (Input.jsx)

  
PasswordInput (PasswordInput.jsx)

  
AuthLayout (AuthLayout.jsx)

  
Reused Button (Button.jsx) for form submit actions.

  
Validation Rules Implemented

Checked in read-only mode against User.js and authController.js:


  
Login (LoginPage)
  
  

  
Email: required; must match /^[^\s@]+@[^\s@]+\.[^\s@]+$/.

  
Password: required (no registration complexity rules enforced on login).

  

  
Registration (RegisterPage)
  
  

  
Full name: required and must not be whitespace-only (!name.trim()).

  
Email: required; must match /^[^\s@]+@[^\s@]+\.[^\s@]+$/.

  
Password: required; minimum 8 characters (MIN_PASSWORD_LENGTH = 8); maximum 72 UTF-8 bytes (MAX_BCRYPT_BYTES = 72, checked via TextEncoder).

  
Confirm password: required and must match password (frontend-only validation; excluded from the intended Stage 2 API payload).

  

  
Both pages validate on submit via noValidate forms, clear the edited field's error in handleChange, and never log sensitive form data.

  
Build and Verification Results

  
Lint (npm.cmd --prefix client run lint): Passed with 0 warnings and 0 errors across 17 files (oxlint).

  
Build (npm.cmd --prefix client run build): Passed (vite build completed in 366ms, bundling client/dist/).

  
Git check (git status -s): Confirmed only the 6 frontend files listed above were added/modified, with zero backend changes.

  
Known Limitations

  
Live Browser Verification Not Completed: Chrome DevTools could not connect (DevToolsActivePort not found at C:\Users\VEDANT PATEL\AppData\Local\Google\Chrome\User Data\DevToolsActivePort), so interactive browser checks (live route transitions, interactive validation clicks, password toggle behavior, and mobile/tablet/desktop viewport rendering) were not executed in Chrome.

  
Stage 1 Scope: Submitting valid forms currently prevents default submission and stops at the Stage 2 TODO comment without making API requests or storing authentication state.

  
# Evently Frontend — Phase 2, Stage 2: Authentication API Integration

We have completed the landing page and authentication UI, including login, registration, reusable form components, client-side validation and navigation.

Now integrate the authentication pages with our existing backend APIs.

Before implementation, inspect the existing backend authentication routes, controllers, middleware, request/response structures and authentication mechanism. Also inspect the existing frontend implementation.

## 1. API Configuration

- Create a centralized API client inside the services folder.
- Configure the backend base URL using Vite environment variables.
- Reuse the existing HTTP client dependency if available; otherwise, use a simple approach without unnecessary dependencies.
- Create an authService.js file to manage authentication-related API requests.
- Follow the existing backend API contracts exactly.
- Handle API errors consistently.

## 2. Login and Registration Integration

Connect the existing form submit handlers with the respective backend APIs.

Login:
- Send email and password.
- Handle successful authentication.
- Display appropriate backend error messages for invalid credentials.
- Redirect regular users to /events and administrators to /admin.

Registration:
- Send name, email and password according to the backend contract.
- Keep confirm password for frontend validation only.
- Handle duplicate email and other backend validation errors.
- Redirect to login after successful registration, unless the existing backend automatically authenticates newly registered users.

For both forms:
- Preserve existing client-side validation.
- Add loading states with appropriate button text.
- Disable submit buttons while requests are in progress.
- Prevent duplicate submissions.
- Display clear success and error feedback.
- Preserve the existing UI and global styling.

## 3. Authentication Context

Create a simple AuthContext and AuthProvider using React Context API.

Manage:
- Authenticated user.
- Authentication status.
- Initial session loading state.
- Login.
- Logout.
- Session persistence across page refreshes.

Create a simple useAuth hook for accessing authentication context.

Follow the existing backend authentication mechanism, whether JWT-based or cookie-based. Prefer HttpOnly cookies if already supported. Do not introduce a different authentication mechanism or unnecessarily modify the backend.

Handle expired or invalid sessions gracefully. Never store passwords or log sensitive authentication data.

## 4. Protected Routes and Role-Based Access

Create a reusable ProtectedRoute component.

Implement the following access rules:

- / and /events: Publicly accessible.
- /my-bookings: Authenticated users only.
- /admin: Administrators only.
- /login and /register: Redirect authenticated users to their appropriate destination.

Redirect unauthenticated users attempting to access protected pages to /login.

Handle unauthorized role access appropriately.

Remember that frontend route protection is for navigation and user experience. Backend authorization remains the actual security boundary.

Keep temporary placeholders for pages that have not been implemented yet.

## 5. Dynamic Navbar

Update the existing reusable Navbar based on authentication status.

Guest:
- Home
- Explore Events
- Login
- Register

Authenticated regular user:
- Home
- Explore Events
- My Bookings
- User name
- Logout

Authenticated administrator:
- Home
- Explore Events
- Admin Dashboard
- User name
- Logout

Ensure the mobile navigation also reflects authentication status.

Connect logout functionality and redirect to the landing page after logout.

## 6. Development Guidelines

Continue following our previously established frontend conventions:

- Simple, readable and maintainable React code.
- Proper separation of concerns and manageable files.
- Meaningful inline comments for important logic.
- Existing global design tokens from index.css.
- Reuse existing components.
- Fully responsive UI.
- Avoid unnecessary abstractions, dependencies and complex state management.
- No mock authentication or mock users.
- No frontend tests.
- Do not modify backend files unless absolutely necessary. Report any backend integration blockers before making backend changes.

## 7. Verification

Manually verify:

- Successful registration.
- Duplicate email registration.
- Successful user and admin login.
- Invalid login credentials.
- Loading and error states.
- Session persistence after page refresh.
- Logout.
- Protected route access.
- Role-based access restrictions.
- Expired or invalid authentication handling.
- Dynamic navbar on desktop and mobile.
- Successful production build.

Only report verification that was actually performed.

Finally, provide a concise summary of files created, files modified, authentication flow, session persistence mechanism, verification results and any known limitations.

Complete authentication integration only. Do not start implementing Explore Events, My Bookings or Admin Dashboard functionality yet.

Proceed with implementation.

Stage 2 authentication integration is complete. All frontend authentication flows now match the existing backend Bearer JWT API contracts without modifying any backend files.

Files Created

  
Environment Configuration
  
  

  
.env.example and .env — Configured VITE_API_URL=http://localhost:5000/api.

  

  
Services
  
  

  
api.js — Centralized axios instance configured from import.meta.env.VITE_API_URL, request interceptor attaching Authorization: Bearer <token>, response interceptor clearing stored auth and dispatching evently:auth-expired on 401 responses from non-auth endpoints, and getApiErrorMessage helper.

  
authService.js — registerUser (POST /auth/register) and loginUser (POST /auth/login).

  

  
Context & Hooks
  
  

  
authContextInstance.js — Holds the AuthContext object separately to keep Vite Fast Refresh clean.

  
AuthContext.jsx — Provides AuthProvider managing user, token, isAuthenticated, isLoading, login, and logout.

  
useAuth.js — Hook wrapping useContext(AuthContext) with a provider guard.

  

  
Route Protection
  
  

  
ProtectedRoute.jsx — Redirects unauthenticated users to /login and renders an Access Denied view when allowedRoles does not include user.role.

  

  
Files Modified

  
LoginPage.jsx — Integrated useAuth().login, loading/disabled submit state ("Signing in..."), inline error/registration-success banners, toast notifications, and role-based redirects (user → /events, admin → /admin).

  
RegisterPage.jsx — Integrated registerUser (excluding confirmPassword), loading/disabled submit state ("Creating account..."), backend error display (including duplicate email 409), toast feedback, and redirect to /login.

  
Navbar.jsx — Dynamically renders guest links (Home, Explore Events, Login, Register), regular user links (Home, Explore Events, My Bookings, user name, Logout), and admin links (Home, Explore Events, Admin Dashboard, user name, Logout) across both desktop and mobile menus, redirecting to / on logout.

  
App.jsx — Wrapped the app with AuthProvider and Toaster, added GuestRoute to redirect authenticated users away from /login and /register, protected /my-bookings with ProtectedRoute, and restricted /admin with ProtectedRoute allowedRoles={['admin']}.

  
Authentication Flow & Session Persistence

  
Backend Mechanism Used: The backend uses stateless Bearer JWT tokens (Authorization: Bearer <token>) generated in generateToken.js and verified by protect / adminOnly in authMiddleware.js. POST /api/auth/register creates a "user" account without returning a token, so registration redirects to /login.

  
Persistence & Expiry Handling: On login, AuthProvider stores token (evently_token) and non-sensitive user (evently_user) in localStorage. On initial mount, readValidatedSession() decodes the JWT payload, checks exp against Date.now(), and verifies payload.userId and payload.role match the stored user; corrupted, mismatched, or expired sessions are cleared immediately. An expiry timeout also clears the session when exp elapses while open, storage events sync logouts across tabs, and 401 responses on protected API calls clear stored auth via evently:auth-expired.

  
Verification Results

  
Lint (npm.cmd --prefix client run lint): Passed with 0 warnings and 0 errors across 23 files (oxlint).

  
Build (npm.cmd --prefix client run build): Passed (vite build succeeded in 382ms, bundling client/dist/).

  
Backend Isolation (git status -s): Confirmed zero backend files were modified.

  
Known Limitations

  
Manual Live E2E / Browser Verification Not Executed Here: Chrome DevTools remote debugging was unavailable in this environment (DevToolsActivePort missing), and the backend server on port 5000 was not running during checks (Start-Process was blocked inside the sandbox). Live end-to-end execution of registration, duplicate-email 409, login, refresh persistence, logout, and protected/admin route navigation against a running backend + MongoDB instance still needs to be exercised manually in the browser with server (npm run dev) and client (npm run dev) both running.