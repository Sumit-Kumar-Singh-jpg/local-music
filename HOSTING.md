# Free Hosting

- Frontend: https://local-music-web.onrender.com
- API health: https://local-music-api.onrender.com/health
- Deployment branch: codex/free-hosting
- Catalogue: 37 tracks and cover images in persistent object storage.
- Existing local listener logins were not migrated. New public accounts can register immediately.
- Generated cloud administrator credentials are in the ignored .env.deploy.local file.

The frontend is a static Render site; the Fastify API uses Render's free web service.
PostgreSQL and audio files are stored separately in a free Neon project in Singapore.
The frontend uses hash routes in production, so deep links do not require host-specific routing.
AUTO_APPROVE_USERS=true enables public registration without granting administrative privileges.

Render's free API sleeps after 15 minutes of inactivity and can take about a minute to wake.
Free Render instance hours and bandwidth are shared with your other services.
Render's free disk is temporary; music is served from Neon object storage instead.
Stay within Neon free storage, compute, and transfer allowances.
No paid database, persistent disk, worker, or instance is required.

## Local Verification

- npm run typecheck
- npm run lint
- npm test
- npm run test:integration
- npm run build
- node --import tsx scratch/verify-library.cjs (local browser integration)
- node scratch/verify-hosted.cjs (hosted browser integration, including temporary-account cleanup)

## Deployment Configuration

See render.yaml for reproducible build and start commands.
DATABASE_URL, JWT_SECRET and CORS_ORIGIN are backend-only settings.
VITE_API_BASE_URL is the public API URL including /api.
Never put database passwords or storage credentials in VITE variables.

The catalogue publishing utility reads the ignored .env.deploy.local file and copies media
and artist metadata to the cloud. It does not copy existing listener accounts or their passwords.
It creates a cloud administrator with a generated password saved only in that ignored file.
Do not run the optional seed against the hosted database.

## Sources Checked November 30, 2026

- https://render.com/docs/free
- https://developers.cloudflare.com/pages/platform/limits/
- https://neon.com/pricing
- https://supabase.com/pricing
