# Scaling notes (Frontend ↔ Backend Integration)

## Authentication
- Prefer **httpOnly, secure cookies** for tokens (mitigates XSS token theft).
- Use **short-lived access tokens** + **refresh tokens** rotated and stored server-side.
- Add CSRF protection if you use cookies for auth.

## API design & performance
- Add pagination + sorting on list endpoints (e.g., tasks).
- Add DB indexes: `userId`, `createdAt`, `status`, and text index for search.
- Introduce caching (Redis) for read-heavy endpoints if needed.
- Add rate limiting, request size limits, and robust input validation everywhere.

## Observability
- Structured logs (pino/winston), request IDs, and centralized error reporting (Sentry).
- Metrics (Prometheus) and tracing (OpenTelemetry) for production systems.

## Codebase structure
- Split API into layers: routes → controllers → services → repositories.
- Share types/contracts (OpenAPI / Swagger) and generate client SDKs.
- CI pipeline: lint, tests, build, security checks (npm audit, Snyk).

## Deployment
- Separate frontend and backend deploys (Vercel/Netlify for FE; Render/Fly.io/AWS for API).
- Use environment-based config, secrets manager, and migrations for schema changes.
