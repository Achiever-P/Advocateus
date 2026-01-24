# AdvocateUs Fullstack — Role-Based Fullstack Architecture (RBFA)

This project is built using Role-Based Fullstack Architecture (RBFA), where each user role (admin, attorney, employee, client) has specific dashboards, pages, and permissions. The earlier version had two separate repositories (client and legal), but now everything is merged into a single, clean, scalable monorepo.

This structure is designed to help you manage your code better, reduce duplication, and understand how enterprise applications handle role-specific routing and access.

## What You Are Working With

You are working on a product that now supports multiple roles. The key idea is that a user should only see and access what they are authorized for. When a user logs in, the app detects their role and redirects them to the right dashboard. This approach avoids messy code and hardcoding logic everywhere.

Each role (admin, attorney, employee, client) has:

- Separate frontend pages
- Protected backend APIs
- Dedicated routing logic
- Shared components where necessary

## How This Works

1. The backend uses Firebase Admin SDK to validate the user token and extract their role
2. The frontend stores role information in context or local storage
3. Based on the role, routing happens like:
   - Admin goes to `/admin/dashboard`
   - Attorney goes to `/attorney/cases`
   - Employee goes to `/employee/timesheet`
   - Client goes to `/client/bookings`
4. Role-based middleware ensures no user can access another role’s routes
5. Shared components (like buttons, modals, headers) are reused across roles to reduce duplication

## GitHub Workflow You Must Follow

1. Always create a new branch from `master` before making changes
2. Branch name format: {feature-name}/{your-name}
   For example: `auth-flow/pair2` or `auth-flow/abhinav`

3. After finishing your task:

- Pull the latest `master`
- Merge your branch into `master`
- Delete your branch

4. Always inform the team before merging any branch into master

## Privacy Rules

- Never share this codebase publicly
- Do not upload this repository to platforms like GitHub public or CodeSandbox
- Sensitive files like `.env` and `firebase-service-account.json` should stay in `.gitignore`
- If you are not sure whether something is safe to share, ask your team lead

## What You Will Learn

During this project, you will learn:

## Tech Stack

You can use separate Google OAuth clients for Login and Calendar.

Frontend (Sign-In):

- REACT_APP_GOOGLE_SIGNIN_CLIENT_ID preferred
- Fallback: REACT_APP_GOOGLE_CLIENT_ID

Backend (Login verifyIdToken):

- GOOGLE_LOGIN_CLIENT_ID preferred
- Fallback: GOOGLE_CLIENT_ID

Backend (Calendar OAuth):

- GOOGLE_CALENDAR_CLIENT_ID
- GOOGLE_CALENDAR_CLIENT_SECRET
- GOOGLE_CALENDAR_REDIRECT_URI (e.g. http://localhost:5001/api/calendar/google/callback)
- Fallbacks: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REDIRECT_URI

Google Cloud Console configuration:

- Login Client: add Authorized JavaScript origins for http://localhost:3000
- Calendar Client: add Authorized redirect URI http://localhost:5001/api/calendar/google/callback

Endpoints:

- GET /api/calendar/google/auth -> returns { url } consent URL
- GET /api/calendar/google/callback -> handles OAuth code and saves tokens on user
- Backend: Node.js, Express.js, MongoDB, Firebase Admin SDK
- Deployment: Vercel (frontend), Railway or EC2 (backend)
- Optional: Cheerio, Puppeteer for scraping if needed

## Final Note

The goal of this architecture is to help you understand how scalable fullstack systems are built in real startups. You are expected to follow this structure, collaborate with your teammates, and write maintainable code. If anything is unclear, ask questions. The more you understand the why behind the code, the better you will build.
