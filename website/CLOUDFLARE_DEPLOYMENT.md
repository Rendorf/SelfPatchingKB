# Cloudflare Workers deployment

This guide deploys the full-stack Next.js application to Cloudflare Workers with the native Workers Builds Git integration. It does not use Cloudflare Pages or GitHub Actions.

## Architecture

```text
GitHub → Cloudflare Workers Builds → selfpatching Worker → selfpatching.com
```

The application uses the OpenNext Cloudflare adapter. The contribution Route Handler runs inside the Worker and calls Resend through its HTTP API. Submissions are not stored in Cloudflare.

## Exact Workers Builds settings

Use these values when importing or connecting the GitHub repository in **Workers & Pages → Create application → Import a repository**.

| Setting | Value |
| --- | --- |
| Repository | `Rendorf/SelfPatchingKB` |
| Production branch | `main` |
| Root directory | `website` |
| Build command | `npm run cf:build` |
| Deploy command | `npx wrangler deploy` |
| Non-production branch deploy command | `npx wrangler versions upload` |

The build command creates `.open-next/` once. The deploy commands upload that existing output and do not rebuild the application.

The project’s standard Next.js build uses the supported Webpack mode. This avoids Turbopack spawning a CSS helper process that is not permitted in some constrained build environments; it does not change the application runtime or output architecture.

### Build watch paths

Configure the production and non-production triggers with:

```text
Include:
website/**
01-resources/artifacts/**

Exclude:
none
```

`website/scripts/generate-resources.mjs` reads the canonical Markdown resources from `../01-resources/artifacts` during every Cloudflare build. These paths ensure both application and resource changes trigger a deployment. If the dashboard accepts only one broad pattern, use `*` with no exclusions.

## Build variables and secrets

Build variables belong in **Settings → Build → Variables and secrets**. They are available while Next.js and OpenNext compile the application.

| Variable | Required? | Build-time or runtime? | Secret? | Purpose |
| --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes for production | Build-time | No | Canonical metadata origin. Set to `https://selfpatching.com`. |
| `NEXT_PUBLIC_CONTRIBUTION_EMAIL` | No | Build-time | No; intentionally public | Adds a visible email fallback after form delivery fails. Omit to keep the destination private. |

No build-time API key is required. Do not place `RESEND_API_KEY` in the build-variable area.

## Runtime variables and secrets

Runtime values belong in the deployed Worker under **Settings → Variables and Secrets**.

| Variable | Required? | Build-time or runtime? | Secret? | Purpose |
| --- | --- | --- | --- | --- |
| `CONTRIBUTION_PROVIDER` | Yes for email delivery | Runtime | No | Set to `resend`. |
| `RESEND_API_KEY` | Yes for email delivery | Runtime | Yes | Authenticates the Resend HTTP API request. |
| `CONTRIBUTION_FROM_EMAIL` | Yes for email delivery | Runtime | No | Verified sender, such as `Self-Patching <contributions@mail.selfpatching.com>`. |
| `CONTRIBUTION_TO_EMAIL` | Yes for email delivery | Runtime | Prefer secret | Destination inbox; comma-separated addresses are supported. |

Never configure production with `CONTRIBUTION_PROVIDER=console`. If runtime delivery is missing or fails, the endpoint returns an error and the interface does not show a false success state.

## First deployment

1. In Cloudflare, select **Workers & Pages → Create application → Import a repository**.
2. Authorize GitHub if needed and choose `Rendorf/SelfPatchingKB`.
3. Enter the exact Workers Builds settings above.
4. Add `NEXT_PUBLIC_SITE_URL=https://selfpatching.com` under Build variables.
5. Select **Save and Deploy**. Verify the generated `workers.dev` URL before attaching the custom domain.
6. Open the Worker settings and add the four runtime contribution variables/secrets.
7. Redeploy after adding runtime values, then send a test contribution and confirm it appears in both Resend delivery logs and the destination inbox.

For a manual first deployment from a trusted local machine, run:

```bash
cd website
npm ci
npm run cf:build
npx wrangler deploy
```

Do not commit a Cloudflare API token or a `.dev.vars` file.

## Non-production branch previews

1. Open the Worker’s **Settings → Build → Branch control**.
2. Keep `main` as the production branch.
3. Enable **Builds for non-production branches**.
4. Confirm the non-production command is `npx wrangler versions upload`.
5. Push a feature branch. Cloudflare will build it and create a preview version without promoting it to production.

The recommended review flow is feature branch → preview URL → pull request → merge to `main` → automatic production deployment.

## Attach `selfpatching.com`

Only attach the domain after the `workers.dev` deployment works:

1. Open the `selfpatching` Worker.
2. Go to **Settings → Domains & Routes → Add → Custom Domain**.
3. Enter `selfpatching.com` and confirm. Cloudflare creates the necessary proxied DNS record and certificate.
4. Set `NEXT_PUBLIC_SITE_URL=https://selfpatching.com` in Build variables and redeploy if the first build used another origin.

No application route for the custom domain is committed in `wrangler.jsonc`.

## Redirect `www` to the apex domain

1. In Cloudflare DNS, create a proxied `A` record for `www` pointing to the reserved placeholder `192.0.2.0`.
2. Open **Rules → Redirect Rules** for the `selfpatching.com` zone.
3. Create a static or dynamic redirect matching `www.selfpatching.com/*`.
4. Redirect to `https://selfpatching.com` while preserving the path and query string.
5. Use status `301` after verifying the rule.

The redirect is managed at Cloudflare’s edge rather than in the Next.js application.

## Knowledge Base build pipeline

```text
01-resources/artifacts/*.md
        ↓ npm run data:generate
website/app/data/resources.generated.json
        ↓ OpenNext build
Cloudflare Worker deployment
```

Workers Builds checks out the complete repository before changing into the `website` root directory, so the generator can read `../01-resources/artifacts`. The generated JSON is reproducible and remains derived from the canonical Markdown records.

## Local Cloudflare validation

Create an ignored `website/.dev.vars` only when testing real email delivery locally:

```dotenv
CONTRIBUTION_PROVIDER="resend"
RESEND_API_KEY="re_replace_me"
CONTRIBUTION_FROM_EMAIL="Self-Patching <contributions@mail.selfpatching.com>"
CONTRIBUTION_TO_EMAIL="owner@example.com"
```

Then run:

```bash
npm run preview
```

Without these values, the production-mode preview intentionally returns `503` for an otherwise valid contribution instead of claiming success.

## Troubleshooting

### Build fails

- Confirm the Root directory is exactly `website` and Node.js satisfies `package.json` (`>=22.13.0`).
- Use `npm ci`, not another package manager; `website/package-lock.json` is canonical.
- Run `npm run data:generate` and confirm the repository checkout contains `01-resources/artifacts`.

### OpenNext output is missing

- The build command must be `npm run cf:build`.
- Confirm `.open-next/worker.js` and `.open-next/assets/` exist at the end of the build.
- Do not use the legacy vinext/Sites build as the Workers Builds command.

### Environment variable is missing

- `NEXT_PUBLIC_*` values belong in **Build variables and secrets** and require a rebuild.
- Resend and contribution settings belong in the Worker’s runtime **Variables and Secrets** area.
- Verify that the values were added to the correct Worker and environment.

### Form works locally but fails in the Worker

- Confirm `CONTRIBUTION_PROVIDER=resend` is a runtime variable.
- Confirm `RESEND_API_KEY` is a runtime secret.
- Verify that `CONTRIBUTION_FROM_EMAIL` uses a domain marked verified in Resend.
- Check Worker observability logs and Resend delivery logs. The application uses `fetch`, not a Node-only email SDK.

### Custom domain does not resolve

- Confirm `selfpatching.com` is an active zone in the same Cloudflare account.
- Check **Settings → Domains & Routes** for certificate or validation status.
- Remove conflicting DNS records only after identifying them; do not change nameservers or unrelated records during application deployment.

### Knowledge Base changes do not trigger a build

- Confirm `01-resources/artifacts/**` is included in both production and non-production build watch paths.
- Confirm the pushed commit contains the changed Markdown record.
- In the build log, look for `Generated 79 resources` (or the new expected count) before the OpenNext build.
