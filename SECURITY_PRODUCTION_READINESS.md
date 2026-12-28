# Locaa-AI production security remediation

## Status

This commit hardens repository hygiene and removes local-only material from the current `main` tree. It does **not** certify the application as production-ready and does not erase old Git history.

## Actions completed in this change

- Added broad ignore rules for local environment files, dependencies, caches, credentials, uploads and generated output.
- Closed an OTP authentication bypass: OTP login and OTP signup now require a recently verified server-side OTP, and the proof is consumed after use.
- Limited API-key authentication to the documented X-API-Key header; query-string API keys are rejected.
- Restricted general JWT authentication to Authorization headers and moved dashboard SSE to short-lived, purpose-scoped stream tokens.
- Added production startup checks for strong independent signing secrets, PostgreSQL, Celery queue mode, and explicit CORS origins.
- Production video jobs now fail closed with HTTP 503 if Celery enqueue fails instead of silently processing inside a web worker.
- Added browser security headers and no-store caching for authentication responses.
- Added a per-email OTP resend cooldown and OTP-type validation; OTP comparisons use constant-time comparison.
- Configured API and worker containers to use the internal Redis service; worker concurrency is set conservatively to one for video workloads.
- Added Docker build-context exclusions so local environment files and runtime credentials are not copied into application images.
- Removed tracked local environment files and tracked dependency/cache files from the current repository tree.
- Replaced the default PostgreSQL password with a required deployment-time `POSTGRES_PASSWORD` variable.
- Kept `.env.example` and `.env.production.example` as configuration templates.

## Immediate credential response required

The repository is public. The previously tracked `backend/.env` contained non-empty values for secret-like settings. Verify each value privately and rotate any real credential immediately. Do not paste values into issues, chat, logs, or commits.

Review and rotate if real:
- `YOUTUBE_CLIENT_SECRET`
- `YOUTUBE_API_KEY`
- `STABILITY_API_KEY`
- `REPLICATE_API_TOKEN`
- `MAIL_PASSWORD`
- `RAZORPAY_SECRET`
- `JWT_SECRET_KEY`

After rotating:
1. Update the deployment secret store and local ignored environment files.
2. Revoke old OAuth/API tokens and sessions where supported.
3. Invalidate existing JWTs by deploying a new strong random JWT signing secret.
4. Confirm production database credentials are unique and strong.
5. Verify no secret is exposed through frontend `VITE_*` variables or logs.

Removing files from the latest tree does not remove them from Git history, forks, caches, or existing clones. Because this is a public repository, rotate first. History rewriting/force-pushing is a separate coordinated operation and is intentionally not performed in this commit.

## Production deployment prerequisites

- Create `backend/.env.production` on the server from `backend/.env.production.example`; never commit it.
- Set `POSTGRES_PASSWORD` in the deployment environment to the same strong database password referenced by `DATABASE_URL`.
- Keep OAuth client secrets, payment secrets, mail credentials, and signing keys server-side only.
- Persist database, media, uploads, and logs using protected volumes and backups.
- Configure HTTPS, a restrictive CORS allowlist, secure cookies, rate limiting, monitoring, and tested restore procedures.
- Run the full backend and frontend test suites and end-to-end tests against a staging environment before production traffic.

## Important limitation

This repository cleanup is a security baseline, not proof that every existing feature, social integration, scheduler, payment flow, or publishing API works. Each integration must be tested with real provider credentials and current platform permissions before enabling automation.
