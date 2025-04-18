Okay, this is a highly detailed breakdown of the user stories into granular, one-story-point tasks, formatted as a markdown checklist. This level of detail is designed for an AI coding agent, aiming to leave minimal ambiguity.

**Definition of Done (DoD) for All Tasks:**

1.  Code implementing the specific task is written and adheres to established coding standards (e.g., PEP 8 for Python, Prettier for JS/TS).
2.  Relevant unit tests covering the specific logic of the task are written and passing.
3.  If the task involves API changes, relevant integration tests are written or updated and passing.
4.  Code successfully merged into the main development branch after code review approval (at least one reviewer).
5.  Functionality related to the task manually tested and verified against the specific task description and relevant story AC.
6.  Relevant documentation (e.g., code comments, API docs via Swagger/OpenAPI if applicable, README updates) is created or updated.
7.  Task marked as complete by the developer/AI agent.
8.  No known critical or high-severity bugs directly caused by this task's implementation.

---

**Markdown Checklist for ShiftMate Offshore Scheduler V1.0**

**Epic: Foundational Setup & NFRs (Sprint 0/1)**

*   **Story: SETUP-01 (Basic Repo Setup)**
    *   [x] Initialize Git repository (`git init`).
    *   [x] Choose and initialize frontend framework (e.g., `npx create-react-app frontend` or `npm create vite@latest frontend -- --template react-ts`).
    *   [x] Choose and initialize backend framework (e.g., `django-admin startproject backend` or `npm init -y` + install Express).
    *   [x] Create basic directory structure (e.g., `frontend/src`, `backend/app`).
    *   [x] Add standard config files (`.gitignore`, `package.json`/`requirements.txt`).
    *   [x] Create initial `README.md` with project title, purpose, and basic setup instructions (install deps, run dev servers).
    *   [x] Perform initial commit.

*   **Story: SETUP-02 (Basic CI Pipeline)**
    *   [x] Choose CI provider (Assume GitHub Actions). Create `.github/workflows` directory.
    *   [x] Create `ci.yml` workflow file.
    *   [x] Define workflow trigger (`on: [push, pull_request]`).
    *   [x] Define job(s) (e.g., `lint-build`). Specify runner OS (`runs-on: ubuntu-latest`).
    *   [x] Add step: Checkout code (`actions/checkout@v4`).
    *   [x] Add step: Set up Node.js (`actions/setup-node@v4`) for frontend.
    *   [x] Add step: Install frontend dependencies (`cd frontend && npm ci`).
    *   [x] Add step: Run frontend linter (`npm run lint` - ensure lint script exists in `package.json`).
    *   [x] Add step: Run frontend build (`npm run build` - ensure build script exists).
    *   [x] Add step: Set up Python (`actions/setup-python@v4`) for backend (if applicable). - *Skipped as backend is Node.js*
    *   [x] Add step: Install backend dependencies (`cd backend && npm ci`).
    *   [x] Add step: Run backend linter (`cd backend && npm run lint` - ensure linter is in deps).
    *   [x] Commit workflow file.

*   **Story: SETUP-03 (Basic Logging)**
    *   [x] Choose backend logging library (e.g., Python `logging`, Node `winston`). Add to dependencies.
    *   [x] Configure basic logger in backend application entry point (e.g., `main.py`, `server.js`).
    *   [x] Set default log level (e.g., INFO).
    *   [x] Configure log format to include timestamp, level, and message (output to console/stdout).
    *   [x] Add a sample log statement at application startup.
    *   [x] Add basic request logging middleware (if applicable) to log incoming request method and path.

*   **Story: SETUP-04 (DB Schema & Migrations)**
    *   [x] Choose ORM (Prisma). Add to backend dependencies.
    *   [x] Configure database connection string (use environment variables, default to local SQLite for dev).
    *   [x] Define `User` model (`id`, `email` (unique), `hashedPassword`, `subscriptionStatus` (String, default 'Free')).
    *   [x] Define `Schedule` model (`id`, `userId` (ForeignKey to User), `startDate`, `workDays` (Integer), `restDays` (Integer)).
    *   [x] Initialize migration tool (`prisma init`).
    *   [x] Auto-generate initial migration script based on defined models (`prisma migrate dev`).
    *   [x] Review and commit the migration script.
    *   [x] Add command to `README.md` for running migrations.

*   **Story: SETUP-05 (HTTPS Enforcement)**
    *   [ ] *Infra Task:* Configure Load Balancer (e.g., AWS ALB, Nginx) listener rule for port 80 to redirect to HTTPS (port 443). (Manual)
    *   [ ] *Infra Task:* Ensure Load Balancer has a valid TLS certificate configured. (Manual)
    *   [ ] *Infra Task:* Configure backend application platform (e.g., Beanstalk, App Runner, K8s Ingress) to expect traffic on its designated port (e.g., 8000) and terminate TLS at the LB/Ingress level. (Manual)
    *   [x] *Optional Backend Task:* Add middleware to check `X-Forwarded-Proto` header (if applicable behind proxy) and reject/redirect non-HTTPS requests if TLS is not terminated upstream.

**Epic: F1 - User Authentication & Account Management (Sprint 1-2)**

*   **Story: AUTH-01 (Frontend Registration Form)**
    *   [ ] Create frontend route for `/register`.
    *   [ ] Create `RegistrationForm` component (`frontend/src/components/Auth/RegistrationForm.js`).
    *   [ ] Add state management for email, password, confirmPassword fields (e.g., `useState`).
    *   [ ] Add controlled input fields (`<input type="email">`, `<input type="password">`) for email, password, confirm password.
    *   [ ] Add labels for input fields.
    *   [ ] Add basic client-side validation display (e.g., message if passwords don't match).
    *   [ ] Add 'Register' button (`<button type="submit">`).
    *   [ ] Add form submission handler (`onSubmit`).
    *   [ ] Add basic CSS styling stubs for the form.

*   **Story: AUTH-02 (Backend Password Hashing)**
    *   [ ] Add `bcrypt` library to backend dependencies.
    *   [ ] Create utility function `hash_password(password)` that takes a plain text password, generates a salt, and returns the bcrypt hash.
    *   [ ] Create utility function `check_password(plain_password, hashed_password)` that uses `bcrypt.compare`.
    *   [ ] Add unit tests for `hash_password` and `check_password`.

*   **Story: AUTH-03 (Backend Registration Endpoint)**
    *   [ ] Create backend API route: `POST /api/auth/register`.
    *   [ ] Implement request body validation (email format, password presence, password complexity - min length).
    *   [ ] Add check: Ensure `password` matches `confirmPassword` from request body.
    *   [ ] Add check: Query database to ensure email is not already registered. Return 409 Conflict if exists.
    *   [ ] Call `hash_password` (AUTH-02) with the provided password.
    *   [ ] Create new `User` record in database (SETUP-04) with email, hashed password, and default 'Free' status.
    *   [ ] Handle potential database errors during user creation.
    *   [ ] Return 201 Created success response (e.g., with user ID or email).

*   **Story: AUTH-04 (Frontend Login Form)**
    *   [ ] Create frontend route for `/login`.
    *   [ ] Create `LoginForm` component (`frontend/src/components/Auth/LoginForm.js`).
    *   [ ] Add state management for email and password fields.
    *   [ ] Add controlled input fields for email and password.
    *   [ ] Add labels for input fields.
    *   [ ] Add 'Login' button (`<button type="submit">`).
    *   [ ] Add form submission handler (`onSubmit`).
    *   [ ] Add basic CSS styling stubs.

*   **Story: AUTH-05 (Backend Login Verification)**
    *   [ ] Create backend API route: `POST /api/auth/login`.
    *   [ ] Implement request body validation (email format, password presence).
    *   [ ] Query database to find user by email. Return 401 Unauthorized if user not found.
    *   [ ] Call `check_password` (AUTH-02) comparing provided password with user's stored `hashed_password`. Return 401 if mismatch.
    *   [ ] If passwords match, prepare success response (token generation handled in AUTH-06).

*   **Story: AUTH-06 (Backend/Frontend Session Management - JWT)**
    *   [ ] Add JWT library (e.g., `jsonwebtoken`, `python-jose`) to backend dependencies.
    *   [ ] Define JWT secret key (use environment variable). Define token expiry time (e.g., 1 hour, 1 day).
    *   [ ] Modify `POST /api/auth/login` (AUTH-05): On successful verification, generate JWT containing `user_id` and `exp` payload.
    *   [ ] Modify `POST /api/auth/login`: Return the generated JWT in the success response body.
    *   [ ] Frontend: Modify login form submission handler (AUTH-04): On successful login response, store the received JWT securely (e.g., `localStorage`, `sessionStorage`, or HttpOnly cookie - decide strategy).
    *   [ ] Frontend: Configure API client (e.g., Axios interceptor) to automatically include the JWT in the `Authorization: Bearer <token>` header for subsequent requests.
    *   [ ] Backend: Create authentication middleware (`verify_token`).
    *   [ ] Backend: Implement `verify_token` middleware: Extract token from `Authorization` header, verify signature using secret key, check expiry, extract `user_id`. Attach `user_id` (or user object) to the request object (e.g., `req.user`). Return 401 if token invalid/missing/expired.
    *   [ ] Backend: Apply `verify_token` middleware to all protected API routes.

*   **Story: AUTH-07 (Frontend Logout)**
    *   [ ] Add a 'Logout' button to the frontend UI (e.g., in a header component visible when logged in).
    *   [ ] Add state management to track login status globally (e.g., React Context, Redux).
    *   [ ] Implement click handler for 'Logout' button.
    *   [ ] Handler should remove the stored JWT (AUTH-06) from client storage.
    *   [ ] Handler should update global login state to logged out.
    *   [ ] Handler should redirect the user to the login page or homepage.

*   **Story: AUTH-08 (Frontend Forgot Password Link)**
    *   [ ] Add a `<Link>` component (from `react-router-dom` or similar) pointing to `/forgot-password` on the `LoginForm` component (AUTH-04).

*   **Story: AUTH-09 (Backend Forgot Password Request)**
    *   [ ] Create backend API route: `POST /api/auth/forgot-password`.
    *   [ ] Validate request body (email presence and format).
    *   [ ] Find user by email in database. If not found, return 200 OK (to prevent email enumeration) but do nothing else.
    *   [ ] Generate a cryptographically secure random token (e.g., `crypto.randomBytes`).
    *   [ ] Define token expiry time (e.g., 15-30 minutes).
    *   [ ] Store the hashed reset token and its expiry time associated with the user ID (e.g., in `User` table or a separate `password_resets` table - requires migration).
    *   [ ] Add email sending library (e.g., `nodemailer`, `django.core.mail`) and configure with service (e.g., SES, SendGrid - requires API keys/setup).
    *   [ ] Construct the password reset URL (e.g., `https://yourfrontend.com/reset-password/<token>`).
    *   [ ] Compose email body containing the reset URL.
    *   [ ] Send the email to the user's registered address.
    *   [ ] Return 200 OK response.

*   **Story: AUTH-10 (Frontend Reset Password Form)**
    *   [ ] Create frontend route for `/reset-password/:token`.
    *   [ ] Create `ResetPasswordForm` component.
    *   [ ] On component mount, extract the `token` parameter from the URL.
    *   [ ] Add state management for `newPassword`, `confirmNewPassword`.
    *   [ ] Add controlled input fields for new password and confirmation.
    *   [ ] Add 'Reset Password' button.
    *   [ ] Add form submission handler.
    *   [ ] Add basic client-side validation (passwords match, complexity).

*   **Story: AUTH-11 (Backend Reset Password Confirmation)**
    *   [ ] Create backend API route: `POST /api/auth/reset-password`.
    *   [ ] Validate request body (token presence, new password presence, complexity).
    *   [ ] Find the user associated with the hashed version of the provided token in the database (AUTH-09).
    *   [ ] Check if the token is present and not expired. Return 400 Bad Request if invalid/expired.
    *   [ ] Call `hash_password` (AUTH-02) with the new password.
    *   [ ] Update the user's `hashed_password` in the database.
    *   [ ] Invalidate/delete the used password reset token from the database.
    *   [ ] Return 200 OK success response.

*   **Story: AUTH-12 (Frontend/Backend Profile Display)**
    *   [ ] Backend: Create API route: `GET /api/users/me`.
    *   [ ] Backend: Apply `verify_token` middleware (AUTH-06) to this route.
    *   [ ] Backend: Retrieve user data (email, subscription_status) from database using `user_id` from `req.user`.
    *   [ ] Backend: Return user data in response.
    *   [ ] Frontend: Create basic `ProfilePage` component or similar settings section.
    *   [ ] Frontend: Add frontend route for `/profile` or `/settings`.
    *   [ ] Frontend: On component mount, make API call to `GET /api/users/me`.
    *   [ ] Frontend: Store fetched user data in component state.
    *   [ ] Frontend: Display user's email and subscription status from state.

**Epic: F2 - Schedule Input & Generation (Sprint 2-3)**

*   **Story: SCHED-IN-01 (Frontend Date Picker)**
    *   [ ] Add date picker library (e.g., `react-datepicker`) to frontend dependencies.
    *   [ ] Create `ScheduleInputForm` component (or add to existing page).
    *   [ ] Import and render the date picker component within the form.
    *   [ ] Add state management for the selected `startDate`.
    *   [ ] Configure date picker props (e.g., `selected`, `onChange`, `dateFormat="yyyy-MM-dd"`).

*   **Story: SCHED-IN-02 (Frontend Number Inputs)**
    *   [ ] Add `<input type="number" min="1">` for 'Work Days' in `ScheduleInputForm`.
    *   [ ] Add state management for `workDays`. Link input value and `onChange`.
    *   [ ] Add `<input type="number" min="1">` for 'Rest Days' in `ScheduleInputForm`.
    *   [ ] Add state management for `restDays`. Link input value and `onChange`.
    *   [ ] Add labels for both inputs.

*   **Story: SCHED-IN-03 (Frontend Input Validation)**
    *   [ ] Add validation logic within `ScheduleInputForm` `onChange` handlers or via a validation library (e.g., `react-hook-form`, `formik`).
    *   [ ] Check if `workDays` and `restDays` are positive integers.
    *   [ ] Add state to hold validation error messages.
    *   [ ] Conditionally render error messages next to the respective input fields.
    *   [ ] Add state to track overall form validity.
    *   [ ] Disable the 'Generate Schedule' submit button if the form is invalid.

*   **Story: SCHED-GEN-01 (Backend API Endpoint - Input)**
    *   [ ] Create backend API route: `POST /api/schedule` (or `PUT` if updating).
    *   [ ] Apply `verify_token` middleware (AUTH-06).
    *   [ ] Add request body validation: `startDate` (valid date format), `workDays` (integer > 0), `restDays` (integer > 0). Return 400 Bad Request if invalid.
    *   [ ] Extract validated data and `user_id` from `req.user`.

*   **Story: SCHED-GEN-02 (Backend Core Calculation - Basic)**
    *   [ ] Create backend function `calculate_schedule_periods(start_date, work_days, rest_days, num_months=12)`.
    *   [ ] Initialize `current_date = start_date`, `is_working = True`, `periods = []`.
    *   [ ] Calculate end date (start_date + ~12 months).
    *   [ ] Loop while `current_date` < end date:
        *   [ ] Determine duration (`work_days` if `is_working` else `rest_days`).
        *   [ ] Calculate period end date (`current_date + timedelta(days=duration - 1)`).
        *   [ ] Append `{ start: current_date, end: period_end_date, type: 'Work'/'Rest' }` to `periods`.
        *   [ ] Update `current_date = period_end_date + timedelta(days=1)`.
        *   [ ] Flip `is_working` flag.
    *   [ ] Return `periods` list.
    *   [ ] Add basic unit tests for a simple case (e.g., 2 on / 2 off).

*   **Story: SCHED-GEN-03 (Backend Calculation - Boundaries)**
    *   [ ] Review and refine date arithmetic in `calculate_schedule_periods` (SCHED-GEN-02) to ensure `timedelta` and date comparisons work correctly across month/year ends.
    *   [ ] Add specific unit tests covering scenarios like:
        *   Period starting late in Dec, ending in Jan.
        *   Schedule starting Feb 28th in non-leap year.
        *   Long period spanning multiple month ends.

*   **Story: SCHED-GEN-04 (Backend Calculation - Leap Years)**
    *   [ ] Review and refine date arithmetic in `calculate_schedule_periods` (SCHED-GEN-02/03) to correctly handle February 29th. Python's `datetime` usually handles this correctly with `timedelta`, but verify.
    *   [ ] Add specific unit tests covering scenarios like:
        *   Schedule starting before Feb 29th in a leap year and ending after.
        *   Period crossing Feb 28/29 in a leap year.

*   **Story: SCHED-SAVE-01 (Backend Save Schedule Inputs)**
    *   [ ] Modify `POST /api/schedule` endpoint (SCHED-GEN-01):
    *   [ ] After validating input, query `Schedule` table (SETUP-04) for existing record with `user_id`.
    *   [ ] If exists, update `start_date`, `work_days`, `rest_days`.
    *   [ ] If not exists, create new `Schedule` record with `user_id` and input data.
    *   [ ] Save changes to database.
    *   [ ] Return 200 OK or 201 Created response.

*   **Story: SCHED-LOAD-01 (Backend Load Schedule Inputs)**
    *   [ ] Create backend API route: `GET /api/schedule`.
    *   [ ] Apply `verify_token` middleware (AUTH-06).
    *   [ ] Query `Schedule` table for record matching `req.user.user_id`.
    *   [ ] If record found, return the `start_date`, `work_days`, `rest_days` in a JSON response.
    *   [ ] If record not found, return 404 Not Found or an empty object/null response.

**Epic: F3 - Calendar Display & Visualization (Sprint 3-4)**

*   **Story: DISP-CAL-01 (Frontend Basic Calendar Grid)**
    *   [ ] Add calendar library (e.g., `react-big-calendar`, `@fullcalendar/react`) to frontend dependencies OR plan custom grid component.
    *   [ ] Create `CalendarView` component.
    *   [ ] Add state for the currently viewed month/year. Default to current month.
    *   [ ] Add state to store schedule definition (`startDate`, `workDays`, `restDays`).
    *   [ ] Add state to store calculated events/periods for the *viewed* month.
    *   [ ] On component mount, call `GET /api/schedule` (SCHED-LOAD-01) to fetch schedule definition. Store in state.
    *   [ ] Implement client-side logic (mirroring SCHED-GEN-02/03/04 or simplified version) OR create backend endpoint to calculate periods for a *specific month* based on saved inputs. Let's assume client-side for now: Create function `getPeriodsForMonth(viewedMonth, scheduleDef)`.
    *   [ ] Call `getPeriodsForMonth` when schedule definition loads or viewed month changes. Store results in state.
    *   [ ] Render the chosen calendar library component, passing the calculated periods/events for the current view. OR Render custom grid structure (divs for days).

*   **Story: DISP-CAL-02 (Frontend 'Work' Day Styling)**
    *   [ ] Define CSS class `.day-work` (e.g., `background-color: lightblue;`).
    *   [ ] Modify calendar rendering logic (DISP-CAL-01): When rendering/configuring day cells or events, if the period type is 'Work', apply the `.day-work` class or style. (Library-specific: use `eventPropGetter`, `dayCellClassNames`, or similar).

*   **Story: DISP-CAL-03 (Frontend 'Rest' Day Styling)**
    *   [ ] Define CSS class `.day-rest` (e.g., `background-color: lightgray;`).
    *   [ ] Modify calendar rendering logic (DISP-CAL-01): When rendering/configuring day cells or events, if the period type is 'Rest', apply the `.day-rest` class or style.

*   **Story: DISP-NAV-01 (Frontend Nav Buttons)**
    *   [ ] Add 'Previous' button/icon (e.g., `<button> &lt; </button>`) within the `CalendarView` component UI, likely near the month display.
    *   [ ] Add 'Next' button/icon (e.g., `<button> &gt; </button>`) within the `CalendarView` component UI.
    *   [ ] Display the current viewed month and year prominently.

*   **Story: DISP-NAV-02 (Frontend 'Next' Month Logic)**
    *   [ ] Add `onClick` handler to the 'Next' button (DISP-NAV-01).
    *   [ ] Handler should increment the `viewedMonth` state (handle year change from Dec to Jan).
    *   [ ] Handler should trigger recalculation/re-fetching of periods for the new month (using `getPeriodsForMonth` from DISP-CAL-01).
    *   [ ] Calendar component should re-render with new data.

*   **Story: DISP-NAV-03 (Frontend 'Prev' Month Logic)**
    *   [ ] Add `onClick` handler to the 'Previous' button (DISP-NAV-01).
    *   [ ] Handler should decrement the `viewedMonth` state (handle year change from Jan to Dec).
    *   [ ] Handler should trigger recalculation/re-fetching of periods for the new month.
    *   [ ] Calendar component should re-render.

*   **Story: DISP-UI-01 (Frontend Current Date Highlight)**
    *   [ ] Define CSS class `.day-today` (e.g., `border: 2px solid red;`).
    *   [ ] Modify calendar rendering logic (DISP-CAL-01): When rendering day cells, check if the cell's date matches the actual current date.
    *   [ ] If it matches, apply the `.day-today` class.

*   **Story: DISP-UI-02 (Frontend Mobile Responsiveness)**
    *   [ ] Add responsive CSS rules (media queries) or use framework grid classes (e.g., Tailwind `sm:`, `md:`) for the `CalendarView` component and its children (grid, buttons).
    *   [ ] Adjust font sizes, padding, margins for smaller screens.
    *   [ ] Ensure calendar grid flows reasonably (maybe fewer columns or vertical scroll if necessary, though full grid is preferable).
    *   [ ] Test layout using browser developer tools (emulating different devices).

**Epic: F7 - Subscription Management (Premium Enablement) (Sprint 4-5)**

*   **Story: BILL-SETUP-01 (Backend Stripe Config)**
    *   [ ] Add Stripe SDK to backend dependencies (`pip install stripe` / `npm install stripe`).
    *   [ ] Obtain Stripe Test API keys (Secret Key, Publishable Key).
    *   [ ] Store Stripe keys securely in backend configuration (use environment variables: `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`).
    *   [ ] Initialize Stripe client instance in backend using the secret key.
    *   [ ] Add Stripe Publishable Key to frontend configuration (via environment variable: `REACT_APP_STRIPE_PUBLISHABLE_KEY` or similar).

*   **Story: BILL-GATE-01 (Backend API Gating Middleware)**
    *   [ ] Create backend middleware function `require_premium`.
    *   [ ] Middleware should check `req.user.subscription_status` (requires AUTH-12 data to be loaded by auth middleware).
    *   [ ] If status is not 'Premium', return 403 Forbidden response with an appropriate error message.
    *   [ ] If status is 'Premium', call `next()` to proceed.
    *   [ ] Identify all backend API routes that require premium access (Customization, PDF, GCal).

*   **Story: BILL-GATE-02 (Frontend Conditional UI)**
    *   [ ] Ensure user subscription status is available in frontend global state (AUTH-12).
    *   [ ] Wrap premium UI elements (buttons for PDF, GCal, Customization triggers) in conditional rendering logic (e.g., `{isPremium && <PremiumButton />}`).
    *   [ ] For free users, either hide the elements OR show them disabled with a 'Premium' badge/tooltip OR make them clickable but trigger an upsell modal (BILL-UPSELL-01). Decide on strategy.

*   **Story: BILL-UPSELL-01 (Frontend Upgrade CTA)**
    *   [ ] Add an 'Upgrade to Premium' button/link in a prominent place (e.g., header, settings page).
    *   [ ] This button should be visible primarily to 'Free' users.
    *   [ ] Link this button to trigger the checkout flow (BILL-CHECKOUT-01/02).
    *   [ ] *Optional:* Create a dedicated `/pricing` or `/upgrade` page explaining premium benefits.

*   **Story: BILL-CHECKOUT-01 (Backend Create Checkout Session)**
    *   [ ] Create backend API route: `POST /api/billing/create-checkout-session`.
    *   [ ] Apply `verify_token` middleware (AUTH-06).
    *   [ ] Get Stripe Price ID for the premium subscription plan from config (requires setting up Product/Price in Stripe Dashboard first).
    *   [ ] Call `stripe.checkout.Sessions.create`.
    *   [ ] Pass `line_items: [{ price: PRICE_ID, quantity: 1 }]`.
    *   [ ] Pass `mode: 'subscription'`.
    *   [ ] Pass `success_url: 'https://yourfrontend.com/checkout-success?session_id={CHECKOUT_SESSION_ID}'`.
    *   [ ] Pass `cancel_url: 'https://yourfrontend.com/calendar'` (or pricing page).
    *   [ ] Pass `client_reference_id: req.user.user_id` (to identify user in webhook).
    *   [ ] Return the `id` of the created session in the response.

*   **Story: BILL-CHECKOUT-02 (Frontend Redirect to Stripe)**
    *   [ ] Add Stripe.js library to the frontend (e.g., via `<script>` tag or `@stripe/stripe-js` package).
    *   [ ] Initialize Stripe.js with the Publishable Key (BILL-SETUP-01).
    *   [ ] Modify the 'Upgrade' button (BILL-UPSELL-01) click handler:
        *   [ ] Call the backend `POST /api/billing/create-checkout-session` (BILL-CHECKOUT-01).
        *   [ ] On success, get the `sessionId` from the response.
        *   [ ] Call `stripe.redirectToCheckout({ sessionId })`.
        *   [ ] Add error handling for API call failure.

*   **Story: BILL-WEBHOOK-01 (Backend Stripe Webhook Endpoint)**
    *   [ ] Create backend API route: `POST /api/billing/webhook` (ensure this route is *not* protected by standard auth middleware).
    *   [ ] Get Stripe Webhook Signing Secret from Stripe Dashboard (for the specific endpoint). Store securely in backend config (environment variable `STRIPE_WEBHOOK_SECRET`).
    *   [ ] In the endpoint handler, read the raw request body.
    *   [ ] Get the `Stripe-Signature` header from the request.
    *   [ ] Use `stripe.Webhook.constructEvent(payload, sig, secret)` to verify signature and parse event. Handle potential signature verification errors (return 400).
    *   [ ] Check `event.type`. If `checkout.session.completed`, log receipt and extract relevant data.
    *   [ ] Return 200 OK response to Stripe immediately after verification/logging (processing happens next).

*   **Story: BILL-STATUS-01 (Backend Update Status on Webhook)**
    *   [ ] Modify webhook handler (BILL-WEBHOOK-01) for `checkout.session.completed`:
    *   [ ] Extract `client_reference_id` (user ID) from `event.data.object`.
    *   [ ] Extract `customer` ID and `subscription` ID from `event.data.object`.
    *   [ ] Find user in database by `user_id`.
    *   [ ] Update user's `subscription_status` to 'Premium'.
    *   [ ] Store the `stripe_customer_id` and `stripe_subscription_id` on the user record (requires DB migration to add fields).
    *   [ ] Save user record. Handle potential errors.

*   **Story: BILL-CANCEL-01 (Frontend/Backend Stripe Billing Portal)**
    *   [ ] Backend: Create API route: `POST /api/billing/create-portal-session`.
    *   [ ] Backend: Apply `verify_token` middleware (AUTH-06).
    *   [ ] Backend: Retrieve `stripe_customer_id` for the user (from BILL-STATUS-01). Return error if not found.
    *   [ ] Backend: Call `stripe.billingPortal.Sessions.create`.
    *   [ ] Backend: Pass `customer: stripe_customer_id`.
    *   [ ] Backend: Pass `return_url: 'https://yourfrontend.com/settings'` (or profile page).
    *   [ ] Backend: Return the `url` from the portal session response.
    *   [ ] Frontend: Add 'Manage Subscription' button to Settings/Profile page (visible only to Premium users - BILL-GATE-02).
    *   [ ] Frontend: Add click handler: Call backend `POST /api/billing/create-portal-session`. On success, redirect browser (`window.location.href = portalUrl`).

*   **Story: BILL-WEBHOOK-02 (Backend Handle Other Webhooks)**
    *   [ ] Expand webhook handler (BILL-WEBHOOK-01):
    *   [ ] Add handling for `customer.subscription.deleted` or `customer.subscription.updated` (check `status` like `canceled`, `past_due`).
    *   [ ] Extract `customer` or `subscription` ID from event. Find user by this ID.
    *   [ ] If subscription is definitively ended/canceled, update user's `subscription_status` to 'Free' in DB.
    *   [ ] Add handling for `invoice.payment_failed`. Log the event, potentially trigger notification to user (future story).

**Epic: F4 - Schedule Customization (Premium) (Sprint 5-6)**

*   **Story: CUST-UI-01 (Frontend Date Click Handler & Modal)**
    *   [ ] Add `onSelectSlot` or `onSelectEvent` (or equivalent day click handler) prop to the calendar component (DISP-CAL-01).
    *   [ ] Implement the handler function.
    *   [ ] Inside handler, check if user is premium (BILL-GATE-02). If not, return or show upsell.
    *   [ ] If premium, get the clicked date.
    *   [ ] Create a `CustomizationModal` component. Add state to control its visibility.
    *   [ ] Set modal visibility to true in the click handler, passing the selected date to the modal.
    *   [ ] Modal should initially show options: 'Change Status', 'Add Personal Event'.

*   **Story: CUST-STAT-01 (Frontend Change Status UI in Modal)**
    *   [ ] Modify `CustomizationModal` (CUST-UI-01).
    *   [ ] Add state within the modal to track the selected action (e.g., 'changeStatus').
    *   [ ] When 'Change Status' is chosen, render radio buttons or dropdown for 'Work' / 'Rest'.
    *   [ ] Add state to hold the selected new status.
    *   [ ] Add a 'Save Status Change' button, enabled only when a new status is selected.

*   **Story: CUST-STAT-02 (Backend Save Override Endpoint)**
    *   [ ] Add `schedule_overrides` table migration: `id`, `user_id` (FK), `date` (Date), `overridden_status` (String/Enum: 'Work'/'Rest'). Add unique constraint on (`user_id`, `date`).
    *   [ ] Create backend API route: `POST /api/schedule/overrides`.
    *   [ ] Apply `require_premium` middleware (BILL-GATE-01).
    *   [ ] Validate request body: `date` (valid date), `status` ('Work' or 'Rest').
    *   [ ] Perform database upsert: Find override for `user_id` and `date`. If exists, update `overridden_status`. If not, create new record.
    *   [ ] Return 200 OK or 201 Created.

*   **Story: CUST-STAT-03 (Frontend Display Override)**
    *   [ ] Backend: Modify `GET /api/schedule` (SCHED-LOAD-01) OR create new endpoint (`GET /api/schedule/overrides?month=YYYY-MM`) to fetch saved overrides for the user/month.
    *   [ ] Frontend: Fetch overrides data along with schedule definition or when month changes. Store in state.
    *   [ ] Frontend: Modify `getPeriodsForMonth` (DISP-CAL-01) or rendering logic: For each day, check if an override exists in the fetched overrides state.
    *   [ ] Frontend: If override exists, use `overridden_status` for styling (DISP-CAL-02/03) instead of the calculated status.

*   **Story: CUST-EVT-01 (Frontend Add Event UI in Modal)**
    *   [ ] Modify `CustomizationModal` (CUST-UI-01).
    *   [ ] Add state within the modal to track selected action ('addEvent').
    *   [ ] When 'Add Personal Event' is chosen, render a text input field for 'Description'.
    *   [ ] Add state to hold the event description. Add max length validation (e.g., 100 chars).
    *   [ ] Add a 'Save Event' button, enabled when description is not empty.

*   **Story: CUST-EVT-02 (Backend Save Event Endpoint)**
    *   [ ] Add `personal_events` table migration: `id`, `user_id` (FK), `date` (Date), `description` (String, max 100 chars).
    *   [ ] Create backend API route: `POST /api/schedule/events`.
    *   [ ] Apply `require_premium` middleware (BILL-GATE-01).
    *   [ ] Validate request body: `date` (valid date), `description` (present, max length).
    *   [ ] Create new record in `personal_events` table.
    *   [ ] Return 201 Created with the new event ID/details.

*   **Story: CUST-EVT-03 (Frontend Display Event Indicator)**
    *   [ ] Backend: Modify `GET /api/schedule` (SCHED-LOAD-01) OR create new endpoint (`GET /api/schedule/events?month=YYYY-MM`) to fetch saved events for the user/month.
    *   [ ] Frontend: Fetch events data along with schedule definition or when month changes. Store in state.
    *   [ ] Frontend: Define CSS class `.day-has-event::after` or similar to display a dot/icon.
    *   [ ] Frontend: Modify calendar rendering logic (DISP-CAL-01): For each day, check if any events exist for that date in the fetched events state.
    *   [ ] Frontend: If events exist, apply the `.day-has-event` class to the day cell.

*   **Story: CUST-DEL-01 (Frontend/Backend Delete Customization)**
    *   [ ] Frontend: Modify `CustomizationModal` (CUST-UI-01). When displaying details of an existing override or event (needs logic to fetch/show details on click), add a 'Delete' or 'Revert' button.
    *   [ ] Frontend: Add click handler for delete button. Call appropriate backend delete endpoint. On success, close modal and trigger data refresh for calendar view.
    *   [ ] Backend: Create API route: `DELETE /api/schedule/overrides/:date`. Apply `require_premium` (BILL-GATE-01). Find override by `user_id` and `date` param. Delete record. Return 204 No Content.
    *   [ ] Backend: Create API route: `DELETE /api/schedule/events/:event_id`. Apply `require_premium` (BILL-GATE-01). Find event by `event_id` param and ensure it belongs to `user_id`. Delete record. Return 204 No Content.

**Epic: F5 - PDF Export (Premium) (Sprint 6)**

*   **Story: PDF-UI-01 (Frontend Export Button)**
    *   [ ] Add 'Export to PDF' button component in `CalendarView`.
    *   [ ] Use conditional rendering (BILL-GATE-02) to show only for premium users.
    *   [ ] Add `onClick` handler to trigger the export process.

*   **Story: PDF-GEN-01 (Backend PDF Generation Endpoint - Basic)**
    *   [ ] Add PDF generation library to backend dependencies (e.g., `reportlab`, `fpdf2`, `pdfkit`).
    *   [ ] Create backend API route: `GET /api/schedule/export/pdf`.
    *   [ ] Apply `require_premium` middleware (BILL-GATE-01).
    *   [ ] Fetch user's schedule definition (SCHED-LOAD-01).
    *   [ ] Fetch user's overrides and events for the next 12 months (CUST-STAT-03, CUST-EVT-03 backend parts).
    *   [ ] Implement logic to calculate the definitive status (generated + override) and events for each day in the next 12 months.
    *   [ ] Use PDF library to create a new PDF document in memory.
    *   [ ] Add basic text content (e.g., loop through months/days and print "Date: Status [Event Desc]").
    *   [ ] Generate PDF stream/buffer.

*   **Story: PDF-DOWN-01 (Backend Response Headers)**
    *   [ ] Modify `GET /api/schedule/export/pdf` (PDF-GEN-01):
    *   [ ] Set response header `Content-Type` to `application/pdf`.
    *   [ ] Set response header `Content-Disposition` to `attachment; filename="ShiftMate_Schedule.pdf"`.
    *   [ ] Send the generated PDF stream/buffer as the response body.
    *   [ ] Frontend: The `onClick` handler (PDF-UI-01) should simply navigate the browser to this endpoint URL (e.g., `window.location.href = '/api/schedule/export/pdf'`), letting the browser handle the download.

*   **Story: PDF-FMT-01 (Backend PDF Formatting - Grid)**
    *   [ ] Refine PDF generation logic (PDF-GEN-01):
    *   [ ] For each month in the 12-month period:
        *   [ ] Draw a title (Month Year).
        *   [ ] Draw day headers (Sun, Mon...).
        *   [ ] Draw a grid of cells representing the days.
        *   [ ] Fill day number in each cell.
        *   [ ] Use PDF library's drawing functions (rectangles, text positioning).
        *   [ ] Set fill color for day cells based on calculated 'Work'/'Rest' status (use colors consistent with web UI).

*   **Story: PDF-FMT-02 (Backend PDF Formatting - Customizations)**
    *   [ ] Refine PDF grid drawing logic (PDF-FMT-01):
    *   [ ] When setting cell fill color, check for status override first. Use override status color if present.
    *   [ ] If personal events exist for a day, draw a small indicator (e.g., a dot using drawing functions) or add event description text (truncated if needed) within the day cell.

**Epic: F6 - Google Calendar Sync (Premium) (Sprint 7-8)**

*   **Story: GCAL-UI-01 (Frontend Connect Button)**
    *   [ ] Add 'Connect Google Calendar' button to Settings page (AUTH-12).
    *   [ ] Use conditional rendering (BILL-GATE-02) for premium users. Show only if not already connected.
    *   [ ] Add `onClick` handler to call the backend auth start endpoint.

*   **Story: GCAL-AUTH-01 (Backend Start OAuth Flow)**
    *   [ ] Add Google API client library to backend dependencies (`google-api-python-client`, `googleapis` for Node).
    *   [ ] Obtain Google Cloud Project credentials (Client ID, Client Secret). Store securely in backend config (environment variables).
    *   [ ] Configure allowed redirect URI in Google Cloud Console (e.g., `https://yourapi.com/api/sync/google/auth/callback`).
    *   [ ] Create backend API route: `GET /api/sync/google/auth/start`. Apply `require_premium` (BILL-GATE-01).
    *   [ ] Use Google client library to generate the authorization URL. Include scopes: `https://www.googleapis.com/auth/calendar.events` and `https://www.googleapis.com/auth/calendar.calendarlist.readonly` (for listing calendars). Include `access_type=offline` (to get refresh token) and `prompt=consent` (optional, forces consent screen).
    *   [ ] Return a 302 Redirect response to the generated Google URL.

*   **Story: GCAL-AUTH-02 (Backend Handle OAuth Callback)**
    *   [ ] Create backend API route: `GET /api/sync/google/auth/callback` (matches redirect URI).
    *   [ ] Extract `code` query parameter from the request. Handle `error` query parameter if user denies consent.
    *   [ ] Use Google client library to exchange the `code` for tokens (`oauth2Client.getToken(code)`).
    *   [ ] Get `access_token`, `refresh_token`, `expiry_date`.
    *   [ ] Store `refresh_token` (encrypted - GCAL-AUTH-03) and potentially `access_token` / `expiry_date` linked to the `user_id` (requires DB migration for fields).
    *   [ ] Redirect user back to frontend settings page (e.g., `https://yourfrontend.com/settings?google_auth=success`).

*   **Story: GCAL-AUTH-03 (Backend Encrypt Tokens)**
    *   [ ] Add encryption library (e.g., `cryptography` for Python) to backend dependencies.
    *   [ ] Generate and store an encryption key securely (environment variable `GOOGLE_TOKEN_ENCRYPTION_KEY`).
    *   [ ] Create `encrypt_token(token)` and `decrypt_token(encrypted_token)` utility functions using symmetric encryption (e.g., Fernet).
    *   [ ] Modify GCAL-AUTH-02: Call `encrypt_token` before saving refresh token to DB.
    *   [ ] Modify logic that retrieves tokens later (GCAL-SEL-01, GCAL-SYNC-01): Call `decrypt_token` after fetching from DB.

*   **Story: GCAL-SEL-01 (Frontend Calendar Selection UI)**
    *   [ ] Backend: Create API route `GET /api/sync/google/calendars`. Apply `require_premium` (BILL-GATE-01). Get user's decrypted Google token (GCAL-AUTH-03). Initialize Google Calendar API client. Call `calendarList.list()` API. Filter for calendars where user has writer access (`accessRole` is `writer` or `owner`). Return list of `{ id, summary }`.
    *   [ ] Frontend: Modify Settings page. If `google_auth=success` query param is present (or check connection status via API), call `GET /api/sync/google/calendars`.
    *   [ ] Frontend: Display fetched calendars in a dropdown or radio button list. Add state to hold the selected `calendarId`.
    *   [ ] Frontend: Include an option like `{ id: 'CREATE_NEW', summary: 'Create New "ShiftMate Schedule" Calendar' }`.
    *   [ ] Frontend: Add 'Confirm Selection' button, enabled when a selection is made.

*   **Story: GCAL-SEL-02 (Backend Save Calendar ID)**
    *   [ ] Backend: Create API route `POST /api/sync/google/select-calendar`. Apply `require_premium` (BILL-GATE-01).
    *   [ ] Backend: Validate request body: `calendarId` (string).
    *   [ ] Backend: If `calendarId` is 'CREATE_NEW': Use Google token (GCAL-AUTH-03) to call `calendars.insert()` API with `summary: 'ShiftMate Schedule'`. Get the ID of the newly created calendar.
    *   [ ] Backend: Save the final `calendarId` (either selected or newly created) to the user's record in the database (requires DB migration for field `google_calendar_id`).
    *   [ ] Backend: Return 200 OK.
    *   [ ] Frontend: Add `onClick` handler to 'Confirm Selection' button (GCAL-SEL-01). Call `POST /api/sync/google/select-calendar` with selected ID. On success, update UI to show connected status and maybe trigger first sync.

*   **Story: GCAL-SYNC-01 (Backend Basic Sync Logic - 1 Month)**
    *   [ ] Create backend function `sync_google_calendar_for_user(user_id)`.
    *   [ ] Inside function: Fetch user's schedule definition (SCHED-LOAD-01). Fetch user's decrypted Google token (GCAL-AUTH-03) and `google_calendar_id` (GCAL-SEL-02). If token or calendar ID missing, return error/stop.
    *   [ ] Initialize Google Calendar API client using the token. Handle potential token expiry/refresh if access token stored (simpler: just use refresh token to get new access token if needed - requires storing refresh token only).
    *   [ ] Calculate target date range (e.g., current date to current date + 1 month).
    *   [ ] Calculate ShiftMate periods within this range (using logic from SCHED-GEN-02/03/04 + overrides CUST-STAT-03).
    *   [ ] For each day in the range:
        *   [ ] Determine final status ('Work' or 'Rest').
        *   [ ] Create Google Calendar event resource object: `{ summary: 'Work'/'Rest', start: { date: YYYY-MM-DD }, end: { date: YYYY-MM-DD+1 } }`. Add unique identifier if possible (e.g., in `description` or `extendedProperties`) to help with deletion later.
        *   [ ] Call `events.insert(calendarId=user.google_calendar_id, body=event_resource)`.
    *   [ ] Add basic logging for sync start/end/errors.

*   **Story: GCAL-SYNC-02 (Backend Sync Logic - 12 Months)**
    *   [ ] Modify `sync_google_calendar_for_user` (GCAL-SYNC-01): Change target date range calculation to be current date to current date + 12 months.
    *   [ ] Ensure loop creating events covers the full 12-month range.
    *   [ ] Consider potential Google API rate limits - add small delays or use batch requests if necessary.

*   **Story: GCAL-SYNC-03 (Backend Sync Update Logic - Delete then Add)**
    *   [ ] Modify `sync_google_calendar_for_user` (GCAL-SYNC-02):
    *   [ ] Before the event creation loop:
        *   [ ] Call `events.list(calendarId=user.google_calendar_id, timeMin=start_date_iso, timeMax=end_date_iso, q='ShiftMate' or filter by extendedProperty if used)`. Handle pagination (`nextPageToken`).
        *   [ ] Collect `eventId`s of previously synced events.
        *   [ ] For each collected `eventId`, call `events.delete(calendarId=..., eventId=...)`. Consider batching delete requests. Handle errors.
    *   [ ] Proceed with the event creation loop as before.

*   **Story: GCAL-SYNC-04 (Frontend/Backend Manual Sync Trigger)**
    *   [ ] Frontend: Add 'Sync Now' button to Settings page, visible if Google Calendar is connected (GCAL-SEL-02). Add state to show 'Syncing...' indicator.
    *   [ ] Backend: Create API route `POST /api/sync/google/trigger-sync`. Apply `require_premium` (BILL-GATE-01).
    *   [ ] Backend: Trigger `sync_google_calendar_for_user(req.user.user_id)` (GCAL-SYNC-03). Consider running this asynchronously (e.g., using Celery, RQ, or background thread) as it might take time. Return 202 Accepted immediately if async.
    *   [ ] Frontend: Add `onClick` handler to 'Sync Now'. Call backend endpoint. Show 'Syncing...' indicator. On success/acceptance, potentially show "Sync started". *Optional: Implement polling or WebSocket to show "Sync complete".*

*   **Story: GCAL-DISC-01 (Frontend Disconnect Button)**
    *   [ ] Add 'Disconnect Google Calendar' button to Settings page, visible if Google Calendar is connected (GCAL-SEL-02).

*   **Story: GCAL-DISC-02 (Backend Disconnect Logic)**
    *   [ ] Create backend API route `POST /api/sync/google/disconnect`. Apply `require_premium` (BILL-GATE-01).
    *   [ ] Fetch user's stored (encrypted) refresh token (GCAL-AUTH-03).
    *   [ ] Use Google client library/HTTP call to revoke the token (e.g., POST to `https://oauth2.googleapis.com/revoke?token=REFRESH_TOKEN`). Handle errors.
    *   [ ] Clear `google_refresh_token` (or equivalent) and `google_calendar_id` fields for the user in the database.
    *   [ ] Return 200 OK.
    *   [ ] Frontend: Add `onClick` handler to 'Disconnect' button. Call backend endpoint. On success, update UI to show disconnected state (hide 'Sync Now'/'Disconnect', show 'Connect').

*   **Story: GCAL-ERR-01 (Backend Basic Error Handling)**
    *   [ ] Wrap Google API calls within `sync_google_calendar_for_user` (GCAL-SYNC-03), auth callback (GCAL-AUTH-02), calendar list (GCAL-SEL-01), disconnect (GCAL-DISC-02) in `try...except` blocks.
    *   [ ] Catch specific Google API exceptions (e.g., `googleapiclient.errors.HttpError`).
    *   [ ] Log detailed error information (status code, message).
    *   [ ] If error indicates invalid credentials (e.g., 401 Unauthorized, token revoked by user), potentially clear stored tokens (GCAL-DISC-02) and update user status.
    *   [ ] If rate limit error (429 Too Many Requests), implement basic exponential backoff and retry (or just fail and log for V1).
    *   [ ] Return appropriate error responses (e.g., 502 Bad Gateway, 500 Internal Server Error) to frontend if sync fails critically.
    *   [ ] Frontend: Add generic error display in Settings page if sync trigger fails or status indicates error.
