# Locaa-AI / South Asia Now — Production Readiness

Last updated: 2026-12-28

## Current stage

**Phase 1 — repository security and stability hardening: implemented in the current `main` tree.**

The current branch has passed the repository CI checks for Python syntax compilation, production Compose YAML validation, and the frontend production build.

## Implemented

- Removed tracked local environment files and tracked dependency/cache files from the current Git tree.
- Added repository and Docker build-context exclusions for environment secrets, credentials, local dependencies, caches, uploads, and runtime output.
- Replaced the default PostgreSQL password with a required deployment-time value.
- Added production startup checks for strong, separate Flask/JWT secrets, PostgreSQL, explicit CORS origins, and Celery queue mode.
- Restricted JWT and API-key authentication to authorization headers; dashboard SSE uses a short-lived, purpose-scoped stream token.
- Fixed OTP login/signup so a recent server-verified OTP is required and consumed; added secure OTP generation, resend cooldown, and constant-time comparison.
- Prevented disabled accounts from refreshing sessions.
- Added browser security headers and no-store caching for authentication responses.
- Updated authenticated download flows to use headers rather than credentials in URLs.
- Configured production API and worker services to use the internal Redis/Celery queue; production fails closed instead of running heavy jobs in web threads.
- Removed mocked Instagram/TikTok success behavior and disabled the legacy schedule endpoint until real scheduling is implemented.
- Added CI for backend syntax, Compose YAML, and frontend build.

## Required before any production deployment

1. Verify privately whether any non-empty values in the previously tracked `backend/.env` were real. Rotate/revoke every real credential, especially YouTube, Stability, Replicate, mail, Razorpay, and JWT signing secrets.
2. Remember that removing files from the current tree does **not** erase Git history, forks, clones, or caches. History cleanup is a separate coordinated operation; rotate secrets first.
3. Create a server-only `backend/.env.production` from the example and a server-only root `.env` from `.env.example`. Use a strong URL-safe PostgreSQL password and the same password in `DATABASE_URL`.
4. Deploy to staging first and test database migrations/backups, authentication, OTP email delivery, video processing through Celery, media storage, OAuth, downloads, and provider publishing with real accounts.
5. Confirm HTTPS termination, reverse-proxy settings, CORS origins, persistent storage, backups, monitoring, and restore procedures.

## Known product blockers

These are intentionally not presented as working features:

- **YouTube multi-channel:** the current integration model allows one integration per provider per user. Connecting and managing 4–5 separate YouTube channels needs a multi-account data model and OAuth/account-selection workflow.
- **Instagram:** actual public-media/CDN upload is not implemented. Publishing now fails closed rather than using a fake URL.
- **TikTok:** the official Content Posting API upload flow is not implemented. Publishing now fails closed rather than reporting mock success.
- **Facebook:** a Graph API Page video upload path exists, but it still requires current API-version validation, valid Page permissions/tokens, and a real end-to-end test.
- **Scheduled publishing:** the legacy `/api/publish/schedule` endpoint returns HTTP 501. A durable scheduler/worker and delivery/retry handling must be implemented before automatic scheduling can be enabled.
- **South Asia Now newsroom:** source ingestion, evidence-linked fact checking, bilingual script generation, editorial approval, and newsroom analytics have not yet been implemented in this repository.

## Monetization and growth

Automation can prepare, render, schedule, and publish content where official APIs and permissions allow. It cannot guarantee audience growth, YouTube Partner Program acceptance, Facebook monetization eligibility, reach, or revenue. Originality, rights, platform policies, channel quality, and audience response remain decisive. News publishing should retain editorial verification and human approval.

## Deployment decision

**Do not deploy this as a fully automatic multi-channel South Asia Now production system yet.** Phase 1 hardening is committed and CI-checked, but the required secret rotation, staging runtime tests, multi-channel account support, Instagram/TikTok integrations, scheduler, and newsroom module remain.
