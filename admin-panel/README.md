# Locaa AI Admin Panel
Separate Next.js administration app for the existing Flask + React/Vite platform.

## Requirements
- Node.js 20+
- pnpm 9+
- Flask backend running on port 5000
- Existing account with an `AdminUser.role = 'admin'` record

## Run locally
From repository root:
```powershell
cd admin-panel
Copy-Item .env.example .env.local
pnpm install
pnpm dev
```
Open http://localhost:3001.

Set `NEXT_PUBLIC_API_BASE_URL` in `.env.local` if Flask is not at http://localhost:5000. Add `http://localhost:3001` to backend `CORS_ORIGINS` for local development.

## Features
- Dashboard: total, active and inactive users, new users, jobs, revenue and subscription mix.
- User management: search, filters, profile details and account activation/deactivation.
- User detail: subscription, verification, usage, payment totals and recent activity.
- Activity: video jobs, API request records and audit events.

## Security
- Flask enforces admin role on every admin API request.
- The panel does not create/promote admin accounts.
- Admin login uses the existing OTP flow.
- Account status changes are written to the existing audit log.
- Never put backend secrets in `NEXT_PUBLIC_*` variables.
- The access token follows the existing Locaa-AI browser localStorage auth pattern. A same-site HttpOnly cookie/BFF flow is recommended as a further production security improvement.
