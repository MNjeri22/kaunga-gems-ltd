# Kaunga & Son Gems Limited

A Next.js and TypeScript website for gemstone trading, gold sourcing and commercial partnerships. The public website and the administration server have different deployment requirements.

## Public website on GitHub Pages

The existing Pages workflow builds a static export on pushes to main. It also supports the approved catalogue publish and unpublish workflow. Only the approved catalogue JSON is exported. The Google tracker, supplier upload and investor room are managed separately with their existing permissions.

```sh
npm ci
npm run typecheck
GITHUB_PAGES=true NEXT_PUBLIC_BASE_PATH=/kaunga-gems-ltd npm run build
```

To review the export locally, copy the build into an HTTP server's `kaunga-gems-ltd` directory. The export can be checked without credentials. Use approved company imagery where available, and identify illustrative imagery in accessible descriptions.

## Server mode

Server mode supports native enquiries, enquiry review, assignment and follow-up, catalogue editing and publishing, investor document access, and recording newsletter opt-ins. It uses Supabase Auth, PostgreSQL and a private storage bucket. Run the schema once in a new Kaunga-owned Supabase project.

| Setting | Purpose |
| --- | --- |
| `NEXT_PUBLIC_KAUNGA_PLATFORM=true` | Enables native forms and platform routes at build and runtime. |
| `NEXT_PUBLIC_SITE_URL` | Canonical website URL, ending in a slash. |
| `KAUNGA_ORIGIN` | Same-origin HTTPS address of the Node server. Use `http://localhost:3000` for local development only. |
| `SUPABASE_URL` | HTTPS project origin. |
| `SUPABASE_AUTH_KEY` | Auth API client key. This server reads it, and the browser receives no keys. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key used by the API. Store it in the hosting provider's secret store. |
| `PORT` | Node server port, defaults to 3000. |

```sh
npm ci
npm run typecheck
NEXT_PUBLIC_KAUNGA_PLATFORM=true npm run build
node app/platform-server.mjs
```

Set the same public variables in the build and runtime environment. For development, start `node app/platform-server.mjs --dev` with the variables above. Production requires a Node host behind HTTPS. Use a dedicated Kaunga project, restrict network access to the origin where supported, and keep the GitHub Pages workflow until the new host is approved for cutover.

### Accounts, documents and operations

- Turn off public sign-up. Create and confirm approved accounts through Supabase Auth. Add their Auth UUID to `kaunga_users` with the intended role. Staff enrol a TOTP authenticator on first sign-in at `/admin/`. Admin API permissions require that factor and an active administrator role.
- Add reviewed PDFs to the private `kaunga-restricted` bucket from an authorised admin workspace after scanning them. Record each file in `kaunga_documents` and set `cleared_for_access` after review. The dashboard grants or revokes access by document and user ID. Files are served through an authenticated route, and the API logs downloads. Existing Google Drive permissions remain independently managed.
- The native catalogue uses its own approved records. Migrate public data only after review. Retain draft records, including KSG-001, in the current tracker until their fields are confirmed and migration is authorised. Drafts must be reviewed and approved before publishing. The API never returns unpublished records.
- Back up PostgreSQL and storage through the provider. Test a restore before cutover. Schedule deletion of expired `kaunga_rate_limits` rows. Set an internal retention schedule for enquiries, documents and audit history. Have counsel review the public website terms and privacy copy before making any compliance claims.
- Newsletter records are opt-ins only. Before sending campaigns, connect an approved mailing provider with unsubscribe handling. Analytics, Search Console, CRM, WhatsApp number verification, and live price licensing are separate provisioning items. No payments or funds custody are built into the release.

### Verification checklist

1. Verify all routes, section anchors, mobile navigation, keyboard focus and slideshow controls. Confirm test listings never appear in the approved catalogue.
2. Inspect the sitemap, canonicals, meta descriptions and public download. Verify the configured domain in Search Console when available.
3. Test the existing Google Forms and private Drive paths using accounts and synthetic data approved for the tracker.
4. On a staging server with a fresh database, submit gold and gemstone enquiries, check the category and reference, update status and follow-up, and verify an audit event was recorded.
5. Verify that anonymous accounts and inactive users cannot read administration data, that administrator access requires TOTP, and that unapproved investors cannot download restricted documents. Grant and revoke access, and verify immediate enforcement on subsequent requests.
6. Create a draft listing, approve it, publish it and verify public display. Unpublish and verify removal. Check that concurrent edits reject stale versions.
7. Verify HTTPS headers, scoped sessions, backup restoration and the upload scanning procedure before cutover.

## Enable GitHub Pages publishing and the on-page form

The admin server dispatches the existing Pages workflow with only the approved public fields. Give the server a dedicated fine-grained GitHub credential limited to this repository and **Actions: Read and write**, via the hosting secret `KAUNGA_GITHUB_ACTIONS_TOKEN`. It needs no direct Contents permission. Keep admin access behind TOTP. Approve a draft, change it to Published, then use **Check publication** until GitHub Pages reports success. Unpublishing uses the same workflow. Do not edit a pending listing or publish the same record from two trackers.

The public site continues to show its Google Form until an administrator sets the GitHub Actions variable `KAUNGA_ENQUIRY_ORIGIN` to the approved admin HTTPS origin and deploys Pages. This embeds the hosted form in the website and writes new enquiries to the Kaunga database. Existing tracker enquiry and attachment history remains in Google. The form never reads that history from the repo.

The included Render Blueprint is a starting point for provisioning and testing. The database schema must be applied to a Kaunga-owned Supabase project. Disable self-signup and create the initial approved administrator before enabling public intake. Enter the provider keys in the host's secret fields only. Confirm live submission and private admin access before changing the site variable. Choose a hosting plan appropriate for production after staging tests.
