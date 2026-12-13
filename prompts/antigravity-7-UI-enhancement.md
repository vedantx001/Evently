# Evently UI Enhancement — Phase 3: Admin Pages

We have completed the Landing, Authentication, Events and Bookings UI enhancements.

The existing admin pages already look professional. Do not redesign them completely. Apply only targeted visual refinements to improve compactness, consistency and usability.

Inspect the existing admin components before implementation.

## 1. Admin Sidebar

- Reduce sidebar width to approximately 220–240px on desktop.
- Add a small WORKSPACE label above navigation links.
- Add a subtle indigo left indicator to the active navigation item.
- Improve navigation hover transitions.
- Use a simple initials-based avatar in the admin profile section.
- Preserve the admin name, email and logout functionality.
- Ensure responsive mobile navigation using the existing mobile menu or a simple collapsible drawer.

## 2. Admin Dashboard

- Preserve all six statistic cards and their actual backend values.
- Retain the existing 3×2 desktop grid.
- Make statistic cards slightly more compact with consistent padding and icon sizes.
- Highlight the Total Revenue card with a solid primary indigo background and white text.
- Add a subtle staggered CSS entrance animation to the statistic cards.
- Reduce unnecessary vertical spacing between sections.
- Make the upcoming events table more compact.
- Add subtle table row hover effects.
- Preserve Seats Available and Manage Events navigation.
- Do not add charts, fake growth percentages or additional statistics.

## 3. Manage Events Page

- Preserve the existing table layout and Create Event button.
- Reduce excessive spacing in the search container and table rows.
- Retain event codes and categories for administrative purposes.
- Improve table header typography and row hover effects.
- Add accessible tooltips or descriptive labels to View, Edit and Delete action buttons.
- Use indigo hover effects for View and Edit, and red hover effects for Delete.
- Preserve existing status badges, search functionality and CRUD operations.
- On smaller screens, allow horizontal scrolling within the table container without causing page-level overflow.

## 4. Event Forms and Modals

- Review existing Create, View, Edit and Delete Event interfaces.
- Improve spacing, typography and visual consistency where necessary.
- Use a compact two-column form layout on desktop where appropriate and single-column on mobile.
- Keep form labels, validation messages and action buttons consistent.
- Use red styling for destructive confirmation actions.
- Preserve all existing form fields, validation and functionality.
- If a component already looks good, leave it unchanged.

## 5. Development Guidelines

- Follow all our established coding guidelines.
- Preserve Indigo & Slate theme, Inter typography and global design tokens.
- Keep the code simple, readable and beginner-friendly.
- UI and UX changes only.
- No backend changes, API modifications or business logic changes.
- No additional dependencies, charting libraries or animation libraries.
- Use lightweight CSS transitions and respect prefers-reduced-motion.
- No frontend tests or unnecessary refactoring.
- Ensure responsive and accessible UI.
- Do not modify previously enhanced user-facing pages.

## 6. Verification

Manually verify dashboard statistics, admin navigation, responsive sidebar, event search, event creation, viewing, editing and deletion.

Verify loading, empty, error and confirmation states.

Run the production build and provide a concise summary of changes, modified files, verification results and known limitations.

Proceed with Phase 3 only. Prioritize small, meaningful improvements over unnecessary redesign.

Phase 3 UI refinements for Evently's admin pages (Admin Sidebar, Admin Dashboard, Manage Events, and Create/Edit Event Forms) are complete, preserving all backend integration, validation, business logic, and previously enhanced user-facing pages.

Summary of Refinements

  

  

Admin Sidebar & Layout (AdminSidebar.jsx, AdminLayout.jsx)


  

  
Reduced desktop sidebar width from lg:w-64 (256px) to lg:w-[232px] (232px) and tightened main content padding (lg:px-8 lg:py-7).

  
Added a Workspace section label above navigation links, an indigo left-edge active indicator bar, and subtle hover transitions (hover:translate-x-0.5 hover:bg-background with motion-reduce: support).

  
Replaced the profile icon with an initials-based avatar (getInitials) while preserving the admin name, email, logout handler, and responsive mobile drawer navigation.

  

  

  

  

Admin Dashboard (AdminDashboardPage.jsx, StatCard.jsx, UpcomingEventsTable.jsx, index.css)


  

  
Preserved all six live backend KPI cards in the existing 3×2 desktop grid while compacting card padding (p-4) and icon containers (h-10 w-10).

  
Highlighted the Total Revenue Generated card with a solid primary indigo background (bg-primary text-surface) and translucent surface icon badge.

  
Added a staggered CSS entrance animation (@keyframes admin-card-enter / .animate-admin-card, 55ms per card) respecting prefers-reduced-motion.

  
Tightened vertical spacing (space-y-6) and compacted UpcomingEventsTable.jsx header/cell padding with subtle indigo row hover tints (hover:bg-primary-light/20), preserving Seats Available and Manage Events links.

  

  

  

  

Manage Events (ManageEventsPage.jsx, EventTable.jsx)


  

  
Compacted the page header spacing, search container (p-3 sm:p-3.5, py-2 input), and table cells (px-4 py-3), while retaining event codes, categories, status badges, search, and Create Event button.

  
Added hover:bg-primary-light/20 row hover states and overflow-x-auto table containment (w-full overflow-x-auto inside min-w-0 flex-1) to keep horizontal scrolling within the table on small viewports.

  
Refined View and Edit buttons with indigo hover styling (hover:border-primary/30 hover:bg-primary-light/60 hover:text-primary) and descriptive title + aria-label attributes alongside the red Delete hover styling.

  

  

  

  

Event Forms & Modals (EventForm.jsx, CreateEventPage.jsx, EditEventPage.jsx)


  

  
Tightened form card padding (p-5 sm:p-6), grid spacing (gap-4 sm:gap-x-5 sm:gap-y-4), and page header spacing (space-y-5) while preserving the responsive 2-column desktop / 1-column mobile layout, validation rules, and actions.

  
Left DeleteEventModal.jsx unchanged as its layout, warning callout, and red destructive confirmation button already matched the target design.

  

  

  
Modified Files

  
AdminLayout.jsx

  
AdminSidebar.jsx

  
AdminDashboardPage.jsx

  
StatCard.jsx

  
UpcomingEventsTable.jsx

  
ManageEventsPage.jsx

  
EventTable.jsx

  
EventForm.jsx

  
CreateEventPage.jsx

  
EditEventPage.jsx

  
index.css

  
Verification Results & Known Limitations

  
Linter (npm.cmd --prefix C:\Evently\client run lint): Passed after all edits with 0 warnings and 0 errors across 49 files (oxlint).

  
Production Build (npm.cmd --prefix C:\Evently\client run build): Succeeded cleanly (vite build -> dist/assets/index-pazk-pXB.css, dist/assets/index-FLGRMbxM.js).

  
Scope Check (git status -s): Confirmed only the 11 Phase 3 files above were modified; no backend or previously enhanced user-facing files were altered.

  
Interactive Browser Verification (Not Automated): Chrome remote debugging is not active (DevToolsActivePort absent), so live interactive verification of admin login, dashboard KPI values, responsive sidebar drawer, event search, and Create/View/Edit/Delete flows (loading, empty, error, and confirmation states) should be performed manually in the browser against the running client and API server.

  
# Evently — Category-Based Event Images

Currently, event images are assigned randomly, which sometimes results in irrelevant images being displayed for events.

Replace the existing randomized image assignment with a consistent category-based image mapping.

All six images are located in client/src/assets/images:

- Technology → tech-summit.jpg
- Music → music-festival.jpg
- Workshop → design-workshop.jpg
- Business → business-image.png
- Arts → arts-image.png
- Sports → sports-image.png

## Implementation

- Create a reusable utility function named getEventImage inside src/utils/getEventImage.js.
- Import the six local images and use a simple object to map categories to their respective images.
- Normalize the category using trim() and toLowerCase() to handle capitalization differences.
- Use tech-summit.jpg as a fallback for missing or unrecognized categories.
- Verify the actual image filenames and extensions before implementation.

## Integration

Use this centralized utility wherever dynamic event images are displayed, including:

- Featured Events on the landing page.
- Explore Events cards.
- Event Details page.
- My Bookings cards.
- Admin event previews, if applicable.

Ensure that the same event displays the same category image throughout the application.

For booking cards, use the associated event's category from the existing booking response.

Remove obsolete randomized image assignment logic and unused imports. Preserve static decorative imagery on the landing and authentication pages.

## Guidelines

- Frontend changes only.
- No backend, database, schema or API modifications.
- No image upload functionality.
- No additional dependencies.
- Keep the implementation simple, reusable and beginner-friendly.
- Preserve existing image sizing, responsive layouts and functionality.
- Add meaningful inline comments where necessary.
- No frontend tests.

Manually verify all six categories, image consistency across pages, fallback behavior and production build.

Report the modified files and verification results.

Proceed with implementation.

Replaced the previous placeholder cover-image mapping with a centralized category-based image resolver using all six verified local image assets.

Implementation & Integration

  

  

Centralized Utility (getEventImage.js)


  

  
Verified all six category asset filenames and extensions in client/src/assets/images:
  
  

  
technology → tech-summit.jpg

  
music → music-festival.jpg

  
workshop → design-workshop.jpg

  
business → business-image.png

  
arts → arts-image.png

  
sports → sports-image.png

  

  
Created getEventImage(category) (and DEFAULT_EVENT_IMAGE = techSummitImg) which normalizes input via trim().toLowerCase() and falls back to tech-summit.jpg when a category is missing, non-string, or unrecognized.

  

  

  

  

Cleanup & Consistent Usage


  

  
eventHelpers.js: Removed obsolete CATEGORY_COVER_IMAGES, DEFAULT_COVER_IMAGE, getEventCoverImage, and unused image imports.

  
mockEvents.js: Removed hardcoded static image imports and image properties so landing page Featured Events resolve via getEventImage(event.category).

  
EventCard.jsx: Updated both landing Featured Events and Explore Events cards to resolve cover imagery via getEventImage(event?.category) with DEFAULT_EVENT_IMAGE onError fallback.

  
EventDetailsPage.jsx: Updated the event cover image (also used for Admin View preview) to resolve via getEventImage(event.category).

  
BookingCard.jsx: Updated My Bookings cards to resolve the cover image from booking.event?.category via getEventImage(event?.category).

  
Preserved static decorative imagery (hero-event.jpg and tech-summit.jpg) in HeroSection.jsx and AuthLayout.jsx.

  

  

  
Created & Modified Files

  
Created: getEventImage.js

  
Modified: eventHelpers.js

  
Modified: mockEvents.js

  
Modified: EventCard.jsx

  
Modified: EventDetailsPage.jsx

  
Modified: BookingCard.jsx

  
Verification Results

  
Reference Check: Searched client/src for getEventCoverImage, DEFAULT_COVER_IMAGE, and CATEGORY_COVER_IMAGES — 0 remaining matches.

  
Linter (npm.cmd --prefix C:\Evently\client run lint): Passed with 0 warnings and 0 errors across 50 files (oxlint).

  
Production Build (npm.cmd --prefix C:\Evently\client run build): Succeeded cleanly (vite build), bundling all six category images (tech-summit, music-festival, design-workshop, business-image, arts-image, sports-image) into dist/assets/.

  
Live Browser Verification: Not executed automatically because Chrome remote debugging (DevToolsActivePort) is inactive; visual rendering across all six categories and fallback behavior on live records should be confirmed in the browser.