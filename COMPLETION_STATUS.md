# Project Status

## Verified locally

- API and web production builds.
- TypeScript checks for API, web and mobile.
- Repository lint (six existing warnings).
- API regression tests for authorization, validation, password redaction, registration mapping and independent app instances.
- Live PostgreSQL integration test: registration and approval, playlist persistence and ownership, duplicate prevention, likes/unlikes and album retrieval.
- API health returns HTTP 200 with database UP; a catalogue stream returns HTTP 206 and the requested 1,024-byte range.
- All 37 SongStorage paths exist on disk. Existing 36 users and 39 tracks preserved after test cleanup.

## Implemented in this pass

- Persistent user-owned playlists with create, read, delete, add and remove track endpoints.
- Persistent, idempotent likes separate from listening counts.
- Database migration for playlist descriptions and track likes.
- Album endpoint shared by web and mobile.
- Consistent JWT signing and verification configuration, database-backed role checks and admin route protection.
- Registration no longer sends an invalid User.name field to Prisma.
- Password hashes stripped from JSON responses; validation errors return HTTP 400.
- Mobile storage dependency, configurable API URL and regenerated Expo route types.
- Web runtime reference fixes, playlist loading and persisted recommended-track additions.

## Database and local runtime

Verified November 30, 2026: PostgreSQL is healthy in Docker. The existing schema matched the first
two migrations but lacked migration history; those migrations were baselined, then the library
migration was applied. Prisma now reports the schema is up to date.

Web: http://127.0.0.1:3000. API: http://127.0.0.1:3001.
For future starts, configure the environment and run from the repository root:

```powershell
npm run infra:up
npm run prisma:generate --workspace @local-music/api
npm exec --workspace @local-music/api -- prisma migrate deploy --schema src/db/prisma/schema.prisma
npm run dev:api
npm run dev:web
```

Seeding is optional and was not run against the existing catalogue.
The seed contains development accounts. Change their passwords before exposing the service.
Use EXPO_PUBLIC_API_URL on mobile, including the /api suffix and a host reachable from the device.
Expo regenerates route declarations when its dev server starts.

## Still unfinished

This is not full completion of the aspirational PRD.
Some settings and administrative controls still need backend integration.
Password reset has no email delivery; offline downloads, listening history, recommendations,
podcasts, social features and desktop packaging are not complete.
Native mobile builds, listening on physical devices and production container deployment still require verification.
Search now uses PostgreSQL and does not require a hosted Elasticsearch instance.
Ingestion depends on external downloader tools and services.

## Hosted Deployment

The frontend is at https://local-music-web.onrender.com and the API at
https://local-music-api.onrender.com. Both use free Render hosting; PostgreSQL and 37 tracks
with cover images are stored on free Neon services. Public registration is enabled.
Hosted browser checks cover signup, search, playlist persistence, like/unlike persistence,
HTTP byte-range streaming, actual audio playback and responsive desktop/mobile layout.
Cloud administrator credentials are in the ignored .env.deploy.local file.

## Checks

```powershell
npm run typecheck
npm run lint
npm test
npm run test:integration
npm run build
```
