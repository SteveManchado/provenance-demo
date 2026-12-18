# Provenance · Art valuation explorer (demo)

**Live demo: [provenance.v3d1.com](https://provenance.v3d1.com)** · Next.js 16 · TypeScript · TanStack Query · Zustand · Tailwind v4 · Jest · GitHub Actions

A small Next.js App Router app to show how I approach a client-facing data product: a catalogue of artworks with model valuations, estimate ranges, price history and a watchlist.

All artists, works, prices and auction houses are **fictional**, generated from a fixed seed.

## What it shows

| Area | Where |
| --- | --- |
| **App Router, Server Components, caching** | `src/app/page.tsx` is a cached Server Component (`use cache` + `cacheLife`) in the static shell. |
| **SSG + ISR** | `src/app/artworks/[id]/page.tsx`: `generateStaticParams` prerenders the 24 most valuable works; other ids get the shell instantly, render on demand and are cached (`cacheTag` per artwork for on-demand revalidation). |
| **Route Handlers / REST API** | `src/app/api/**`: token endpoint, paginated list and detail, Zod-validated query strings, consistent JSON errors. |
| **Token auth** | Short-lived signed bearer tokens (`src/lib/server/token.ts`). The client caches the token in memory, shares one in-flight refresh and retries once on 401 (`src/lib/api/client.ts`). |
| **Rate limits** | The API returns `429` + `Retry-After`; TanStack Query retries 429/5xx, never other 4xx, and waits for `Retry-After`. |
| **TanStack Query** | Query key factory, `useInfiniteQuery` with cursor pagination and infinite scroll, `placeholderData` to avoid flashing on filter changes, `useQueries` on the watchlist (`src/lib/api/queries.ts`). |
| **Zustand vs Context** | Context for the API client (stable, app-wide dependency). Zustand for the watchlist (frequently updated client state read by many components, persisted, slice subscriptions). Server data stays in TanStack Query. See the comment in `src/app/providers.tsx`. |
| **Forms** | React Hook Form + Zod on the client; the Server Action re-validates with the same schema (`src/lib/validation`, `src/app/artworks/[id]/actions.ts`). |
| **Design tokens** | Tailwind v4 `@theme` tokens in `src/app/globals.css` (colour, type, radius, shadow), the shape a Figma variables export maps to. |
| **Accessibility** | Skip link, landmarks, labelled form errors (`aria-invalid`/`aria-describedby`), `aria-live` result counts, chart with a text summary and data table for screen readers, reduced-motion support. |
| **URL state** | Search, medium and sort live in the query string: shareable, and they survive refresh and back/forward. |
| **Tests** | Jest + React Testing Library: data layer, token signing, API client retry/refresh logic, form schema, a component test. |
| **CI/CD and AWS** | GitHub Actions (lint, typecheck, tests, build, Docker image). `output: "standalone"` + `Dockerfile` for AWS App Runner or ECS Fargate. |

## Run it

```bash
npm install
cp .env.example .env.local   # set API_TOKEN_SECRET
npm run dev                  # http://localhost:3000
npm test
npm run build && npm start
```

Container:

```bash
docker build -t provenance-demo .
docker run -p 8080:8080 -e API_TOKEN_SECRET=change-me provenance-demo
```

## Deploying on AWS

- **App Runner:** push the image to ECR, create an App Runner service from it on port 8080, and store `API_TOKEN_SECRET` in Secrets Manager.
- **Amplify Hosting** also works without the Dockerfile; it builds Next.js directly from the repo.
- In production, put CloudFront in front for `/_next/static` and use a shared store (Redis/ElastiCache or the WAF) for rate limiting, since the demo limiter is in memory per instance.

## What I'd do next in a real project

- Replace the demo token endpoint with the real auth provider (Clerk, Cognito or OAuth) and pass the session to Route Handlers.
- Generate API types from the backend's OpenAPI schema (e.g. FastAPI) instead of hand-written types.
- Virtualise very long result lists, add Playwright end-to-end tests and Sentry.
