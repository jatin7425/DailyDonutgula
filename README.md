# Daily Donutgula

Daily Donutgula is an editorial publication with distinct News and Stories sections, a responsive reader experience, and a Cloudflare backed editorial workspace. This phase intentionally has **no Firebase Authentication or Google Sign-In**. Editorial access uses a Cloudflare Worker bootstrap secret and individual role keys.

## Architecture

- **Web:** Next.js App Router, TypeScript, React, Tailwind CSS, and OpenNext for Cloudflare Workers.
- **API:** A separate TypeScript Cloudflare Worker with centralized JSON errors, input validation, and server-side role checks.
- **Content:** Firestore REST API accessed only by the API Worker through a Google service account. Firestore rules deny direct client access.
- **Media:** Cloudflare R2 for cover images.
- **Newsletter and reader analytics:** Cloudflare D1 stores newsletter signups and pseudonymous article sessions, including views, active read time, scroll depth, device class, country, and referring host.
- **Roles:** Super Admin, Admin, Editor, and Author. Per-user keys are randomly generated, stored as SHA-256 hashes in Firestore, and shown once when issued.

The UI contains homepage, News, Stories, category/search experiences, article pages, newsletter form, legal pages, metadata, Open Graph and Twitter cards, sitemap, and robots.txt. The workspace includes overview metrics, article create/edit/delete, Markdown preview/editor controls, R2 upload, SEO fields, team key management, and audience analytics for views, engaged reads, reading time, scroll depth, popular articles, traffic sources, devices, and countries. Article saves also maintain Firestore `categories` and `tags` documents. The API Worker exposes a remote Streamable HTTP MCP server with per-user tool grants configured in the editorial workspace.

## Project layout

```text
src/app/                  Public routes, article pages, metadata, sitemap, robots
src/components/           Publication and editorial workspace UI
src/lib/                  Content types and API client
worker/src/index.ts       REST API and Firestore service-account access
worker/migrations/        D1 schema
worker/wrangler.toml      API Worker bindings
wrangler.toml             OpenNext web Worker configuration
firestore.rules           Denies direct client access; API uses server credentials
firestore.indexes.json    Composite indexes for public/admin queries
firebase.json             Firebase CLI mapping for Firestore rules and indexes
```

## Requirements and local setup

Use Node.js 20 or newer and npm. The site displays published Firestore articles only; empty collections stay empty. Configure Cloudflare local bindings and a Firebase project with Firestore enabled:

1. Copy `.env.example` to `.env.local` and `.dev.vars.example` to `worker/.dev.vars`. Replace placeholders with development values. Keep service credentials and workspace keys private.
2. Create the R2 bucket and D1 database named in `worker/wrangler.toml`, then put the real D1 database ID in that file. For local D1 only, Wrangler can apply migrations without a remote account resource.
3. Apply all D1 migrations and start the API Worker:

   ```sh
   npx wrangler d1 migrations apply daily-gemini-newsletter --local --config worker/wrangler.toml
   npm run dev:api
   ```

4. Start the Next.js dev server in another terminal with `npm run dev`. Set `NEXT_PUBLIC_API_URL=http://localhost:8788` in `.env.local` so the site reads published articles from the local API.
5. For a production-like Cloudflare runtime preview, run `npm run preview` after configuring the local Worker and Firestore credentials. It builds OpenNext using `wrangler.preview.toml` and serves the web Worker at port 8787; the API Worker should be running at port 8788.

The API requires a Google Cloud service account with Firestore access. Store the complete JSON service-account credential in `FIREBASE_SERVICE_ACCOUNT` as a Worker secret; set `FIREBASE_PROJECT_ID` as a Worker variable. Generate a long random `ADMIN_API_KEY` and add it as a Worker secret. The bootstrap key authenticates as Super Admin and must be kept private. Add team members in the admin workspace to issue individual keys.

## Environment variables

Web build/runtime configuration:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin for metadata and sitemap. |
| `NEXT_PUBLIC_API_URL` | Public origin of the Daily Donutgula API Worker. |

API Worker configuration:

| Variable | Storage | Purpose |
| --- | --- | --- |
| `FIREBASE_PROJECT_ID` | Wrangler variable | Firestore project identifier. |
| `ALLOWED_ORIGIN` | Wrangler variable | Comma-separated allowlist of browser origins, including the deployed Cloudflare Workers site origin. |
| `MCP_PUBLIC_URL` | Wrangler variable | Canonical API Worker origin; OAuth issuer, MCP resource, and endpoints are derived from it. |
| `LITELLM_API_URL` | Wrangler variable | LiteLLM chat-completions endpoint used for automatic publication review. |
| `LITELLM_MODEL` | Wrangler variable | Model ID sent to the moderation pipeline (default: `gemini-3.5-flash`). |
| `LITELLM_PROVIDER_POOL` | Wrangler variable | Provider pool passed as the gateway's `model_name` query parameter (default: `gemini`). |
| `OAUTH_KV` | KV namespace binding | OAuth client registrations, grants, and tokens. |
| `FIREBASE_SERVICE_ACCOUNT` | Worker secret | Google service account JSON used only by the API Worker. |
| `ADMIN_API_KEY` | Worker secret | Bootstrap Super Admin access key. |
| `LITELLM_API_KEY` | Worker secret | Raw bearer master key for the LiteLLM gateway, used only by the API Worker. |

The API key is sent in the `x-admin-key` header and held in browser `sessionStorage` for the current tab session. This is a lightweight editorial access mechanism, not user identity management or Firebase Authentication. Distribute team keys privately and rotate them if exposed. Cloudflare Worker secrets must never be prefixed with `NEXT_PUBLIC_`.

Reader analytics use a random first-party tab session ID in `sessionStorage`, then store only a keyed pseudonymous value in D1. They record one view per article per tab session, active time, maximum scroll depth, device category, approximate country, and referring website host. IP addresses, full referrer URLs, and raw user-agent strings are not stored. Review the 7, 30 and 90 day reports in the admin workspace. The MCP endpoint supports standard OAuth 2.1 for compatible chat clients and legacy workspace Bearer keys. During OAuth authorization, users sign in with their existing workspace key; tokens retain that user's role and MCP permissions.

## API surface

- `GET /api/health`
- `POST /mcp` Streamable HTTP MCP endpoint; authenticate with OAuth 2.1 or, for compatible clients, `Authorization: Bearer <workspace-key>`
- MCP `upload_cover_image` is available with `media:upload`, `articles:create`, or `articles:update`. Supply either a public HTTPS image URL or base64 image data (raw base64 or a data URL; the image format is detected from its bytes). JPEG, PNG, WebP and AVIF images up to 8 MB are accepted; use its returned URL as the `image` field when creating or updating an article. A chat client must forward attachment bytes as base64 for direct uploads.
- `GET /api/articles` with `type`, `category`, `search`, `limit`, and opaque `cursor` parameters
- `GET /api/articles/:slug` for published articles
- `POST /api/newsletter`
- `POST /api/analytics/article` for anonymous article views and engagement updates
- Protected `GET /api/admin/analytics?days=7|30|90`
- Protected editorial routes: `POST /api/admin/session`, `GET /api/admin/overview`, `GET|POST /api/admin/users`, `PATCH /api/admin/users/:id`, `POST /api/admin/users/:id/rotate-key`, and article/media CRUD routes
- `GET /media/:key` for public cover image delivery

The API enforces role permissions server-side. Authors can only access their own articles and save drafts or submit for review. Editors can manage and publish content. Admins can manage content and non-administrator team accounts. The bootstrap Super Admin can manage all roles. Important content and account changes create audit log records.

Publishing runs an AI policy review. The article editor stores and displays the review timestamp, model, short summary, and a checklist of policy outcomes. Explicitly flagged checks hold the article in review; uncertain or missing detail is shown as unassessed and does not by itself block publication. If the moderation service is unavailable or returns an invalid response (including gateway authentication errors), publishing fails open: the article is published without AI validation, clearly marked “Unreviewed,” and recorded in the audit log. This is an intentional availability-over-safety tradeoff; verify published content manually while the moderation service is down. “Clear” means no concern was detected in the supplied text, not legal advice or independent fact-checking.

## Deployment

1. Configure Firestore, publish `firestore.rules` and `firestore.indexes.json`. The rules deny all direct client access; only the API Worker service account accesses Firestore. Collections are created as documents are added.
   To publish the checked-in Firestore indexes, sign in with a Google account that can manage this project and run `npx firebase-tools deploy --only firestore:indexes --project YOUR_FIREBASE_PROJECT_ID`.
2. Create the `daily-gemini-media` R2 bucket and `daily-gemini-newsletter` D1 database. Set the D1 ID and production API Worker values in `worker/wrangler.toml`.
3. Add `FIREBASE_SERVICE_ACCOUNT`, `ADMIN_API_KEY`, and the gateway's raw `MASTER_KEY` as the `LITELLM_API_KEY` Worker secret. Set `FIREBASE_PROJECT_ID`, `MCP_PUBLIC_URL` (the canonical HTTPS origin of the API Worker), `LITELLM_API_URL`, `LITELLM_MODEL`, `LITELLM_PROVIDER_POOL`, and production `ALLOWED_ORIGIN`. The OAuth issuer, MCP resource, and endpoints are derived from `MCP_PUBLIC_URL`; MCP clients can use OAuth Client ID Metadata Documents or dynamic client registration. The app's own authorization page validates workspace keys and preserves user-specific MCP permissions. Do not derive the issuer from an untrusted request host. Create and bind the `OAUTH_KV` namespace, apply all D1 migrations remotely, and deploy with `npm run deploy:api`.
4. Replace the sample API hostname in `wrangler.toml` with the deployed API Worker URL, then deploy the Next.js site with `npm run deploy`. The deploy script sets the production site and API URLs explicitly so local `.env.local` values cannot be bundled into the browser.
5. Sign into `/jatin-admin` with the bootstrap key, then issue individual team keys. The workspace never creates Firebase Authentication accounts or emails keys.

## Scope and operational notes

- Newsletter signups are stored in D1, but this phase does not send email, implement double opt-in, or provide an unsubscribe flow. Add those before using the list for campaigns.
- Analytics views are deduplicated per article and browser tab session using a keyed HMAC of a random session ID. Raw IP, full referrer URLs, and user-agent strings are not written to analytics records.
- The main editor uses Markdown with formatting controls rather than a WYSIWYG editor. Publication can be manual; scheduled publishing is not included.
- The public site reads published articles from Firestore through the API Worker and does not include bundled sample stories.
- Provider quotas and free-tier limits can change. Review current Cloudflare and Google Cloud limits before launch; optimize uploaded image sizes and monitor Firestore reads, D1 storage, Worker requests, and R2 usage.
