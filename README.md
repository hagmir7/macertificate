# macertificate.com

A free Arabic / French / English printable studio. Next.js App Router + Tailwind CSS 4 frontend, Laravel 13 REST API, Filament 5 administration, and mPDF. PHP 8.3+ and Node 20.9+ are required. Dependency lockfiles pin installed versions.

## Run locally

```powershell
cd api
composer install
Copy-Item .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve --host=127.0.0.1 --port=8107
```

In another terminal:

```powershell
cd web
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open http://localhost:3000 (also `/fr` and `/ar`). English is the default language and has no `/en` prefix. Old `/en` URLs redirect to the matching unprefixed page. Configure `FRONTEND_URL` in `api/.env` to exactly match the browser's origin. The default is `http://localhost:3000`; `http://127.0.0.1:3000` is a different origin.

## What's included

- 24 certificates: appreciation, excellence, participation, graduation, attendance and achievement, each in four styles. Weekly/monthly planners and a school timetable use a grid renderer.
- Search, category/style/orientation filters, live preview, editable text, accent and font, A4/Letter and orientation, optional logo/signature, 2× PNG, print and server PDF.
- Shared `shared/templates.json`, validated with Zod in the frontend and seeded into the API. Coordinates use millimetres on the reference A4 page; renderers scale proportionally for other paper sizes.
- Localized routes, language and direction, metadata, hreflang, expanded FAQ structured data, sitemap and robots. About, Contact, Privacy, Terms, Cookies and Cookie settings have content in all three languages. Cookie settings save/reset the real browser preference. Set `NEXT_PUBLIC_CONTACT_EMAIL` to publish an email channel; until then Contact explicitly offers a local message download rather than sending messages.
- Manrope for English/French UI and Readex Pro Variable for Arabic, with 16px regular interface text. Page transitions respect reduced-motion preferences, and the responsive navigation marks the current category.
- Five selectable document fonts share one font manifest and identical browser/PDF files. Arabic lists only compatible fonts. PNG export embeds the selected font and supports genuine transparent backgrounds; PDF viewers typically display a white page even without a painted background.
- Filament CRUD for categories, templates, tools and FAQs. Translation fields are JSON objects by locale. This deliberately uses JSON translation storage rather than separate translation tables.
- PDF input and image validation, 20 requests/minute/IP, private cached PDFs, CORS origin restriction and scheduled expiration.

If `API_URL` is configured, the frontend reads active template specs with a five-minute fetch cache; it uses the bundled catalog if the API is unavailable. Set both server-side `API_URL` and client-side `NEXT_PUBLIC_API_URL`. Template schema changes require compatible renderers. To regenerate the initial catalog, run `node scripts/generate-catalog.mjs` at repository root, then `php artisan db:seed --class=CatalogSeeder` in `api`. Reseeding overwrites matching seeded templates; use it deliberately.

## Admin

Add your email to `ADMIN_EMAILS` in `api/.env` (comma-separated allowlist), then run `php artisan make:filament-user`. No default admin credentials are provided. Open http://127.0.0.1:8107/admin. Only allowlisted users can access the panel, including in local development.

## API

All endpoints use `/api/v1`: `GET /categories`, `GET /templates?category=certificates`, `GET /templates/{slug}`, `GET /tools/{slug}`, `GET /sitemap-data`, and `POST /templates/{slug}/pdf`.

```json
{"locale":"ar","paper":"A4","orientation":"landscape","values":{"title":"شهادة شكر وتقدير","recipient":"أحمد بن علي","message":"شكرًا لعطائك"},"color":"#477565","font":"serif","images":{},"cells":[]}
```

PDF response is an attachment. Images are PNG/JPEG/WebP data URLs under 2 MB with a 6000-pixel dimension cap. Text is escaped and stripped of HTML. Images are processed in memory. Generated PDFs contain entered information and remain in private storage for up to 24 hours; the cleanup schedule must run. They are never exposed as public static files. Restrict the server request body to about 6 MB at the web server/PHP layer.

## Verification

Component layouts, responsive states, RTL adjustments and preview decorations use Tailwind utilities in JSX. Repeated button, field and typography recipes live in `web/components/ui.ts`. `globals.css` contains theme tokens, base accessibility rules and physical print isolation; `fonts.css` registers the self-hosted fonts. Template coordinates, selected colors and preview scaling remain dynamic values read from the shared specification.

`shared/fonts.json` defines document font IDs, filenames, and language compatibility. Run `node scripts/sync-fonts.cjs` at repository root after adding licensed fonts to mirror browser/PDF assets and regenerate `web/styles/document-fonts.css`. Deploy the entire `shared` directory, including its `fonts` directory, beside `api`. mPDF preserves the selected font and uses OpenType shaping for Arabic rather than automatic font substitution.

Development uses a separate `.next-dev` cache so source changes cannot conflict with a production build. The dev server listens on IPv6 with dual-stack support to allow the locale proxy to reach both localhost address families on Windows.

```powershell
cd api
php artisan test
cd ../web
npm run build
npx playwright install chromium
npx playwright test
```

The API suite exercises validation, invalid images, throttling, CORS, real cached PDF output, and all 27 designs in all three languages. Browser tests cover search, filtering, editing, PNG/PDF downloads, French grid entry, static pages, Arabic RTL, and mobile overflow. Screenshots are written to `artifacts/`.

When the development servers are already running, use `npx playwright test --config playwright.live.config.ts` to test `http://localhost:3000` without starting duplicate servers. An isolated production build can use `NEXT_DIST_DIR=.next-qa` to avoid replacing the running development build.

## Search metadata

All public pages have localized titles, descriptions, Open Graph/Twitter previews and reciprocal `en`, `fr`, `ar` and `x-default` links. Canonicals preserve the current page URL and query string. The request host and protocol also determine sitemap, sharing-image and structured-data URLs; `NEXT_PUBLIC_SITE_URL` is a fallback. A hosting reverse proxy must supply accurate, sanitized `Host`/`X-Forwarded-Host` and `X-Forwarded-Proto` headers. English URLs remain unprefixed.

The sitemap includes the 54 indexable language-specific routes and excludes Cookie settings, which uses `noindex, follow`. Invalid categories and tools return 404. Set `NEXT_PUBLIC_NOINDEX=true` before building a staging deployment to prevent indexing. Keep crawler access available so that directive can be read. Page, organization, website, breadcrumb, tool-list, application and FAQ structured data describe the visible content without invented ratings or contact details. Social images are generated locally at `/api/og` with bundled fonts. The SEO browser suite checks all 57 pages, URL alternates, navigation, sitemap, 404s and PNG responses.

Run final SEO navigation checks against a production build. With the installed Next.js version, development mode retains the previous page’s head metadata after soft navigation; the production build replaces it correctly. Direct page responses are correct in both modes.

## cPanel deployment

Deploy `api` and its sibling `shared` folder outside the public web directory. Point the API subdomain document root to `api/public`. Use PHP 8.3+ with mbstring, gd, intl, pdo_mysql, fileinfo, and zip. Run `composer install --no-dev --optimize-autoloader`, configure MySQL, `APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`, `FRONTEND_URL`, `ADMIN_EMAILS`, `CACHE_STORE=file`, and `SESSION_DRIVER=file`. Generate the key once, run `php artisan migrate --seed --force`, then `php artisan optimize`. Make `storage` and `bootstrap/cache` writable. Do not replace an existing application key during subsequent deployments.

Run `* * * * * /path/to/php /path/to/api/artisan schedule:run >> /dev/null 2>&1` in cPanel cron. mPDF uses `storage/app/mpdf-tmp` and requires no sudo or external binary.

The frontend needs a Node-capable cPanel application or separate Next.js hosting. A PHP-only host cannot run the Next.js server. Static export is not configured because it would disable dynamic CMS content.

### Deploy after pulling main

The temporary testing domains are `https://subc.in` for the frontend and `https://api.subc.in` for Laravel. The public brand remains macertificate.com. The deployment defaults and example settings use these test domains; the temporary frontend emits `noindex` unless explicitly overridden. Canonicals and language alternates still use the full current request URL.

For the test server, update the existing `~/.config/macertificate/deploy.env` URL settings to match `scripts/deploy.env.example`, including `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_NOINDEX=true`. In the server's existing `api/.env`, set `APP_URL=https://api.subc.in` and `FRONTEND_URL=https://subc.in`, preserving the application key, database settings and other secrets. Update any URL overrides set in the cPanel Node application's environment as well. Existing settings outside Git take precedence over deployment defaults and are not changed by a pull. Rebuild with `bash scripts/deploy-pull.sh --force` after changing settings. When launching on the permanent domains, update all site/API URL values and set `NEXT_PUBLIC_NOINDEX=false`.

The deployment scripts are adapted from [MaFolder's scripts](https://github.com/hagmir7/mafolder/tree/main/scripts) for this repository's `api`, `web`, and `shared` directories. Run them on the Linux production host. They require Bash, Git, `flock`, curl, Node.js 22+, npm, Composer, and the PHP extensions listed above. The scripts do not connect to a server or fetch source code for you.

1. Clone this repository outside the public web directory, on `main`. Configure `api/.env` and complete the initial Laravel installation described above, including generating the key and seeding the catalog **once on a new database**. Later deployments only run migrations; they preserve the application key and catalog edits.
2. In cPanel **Setup Node.js App**, use the checkout's `web` directory for a new application, or keep the repository root if your existing application is already registered there. Both roots have a `server.cjs` startup file: the repository-root entry forwards to the frontend launcher. Select Node.js 24, production mode, `server.cjs` as the startup file, and attach the frontend domain. Keep the API document root at `api/public` and retain the PDF-cleanup cron above. Deployment requests a Passenger restart at both supported roots.

   Keep an existing application root in place when changing the startup file. CloudLinux's **change application root** operation relocates application files; moving a parent checkout into its existing `web` directory can collide with `web/tmp` and other files. A `shutil.Error: Destination path .../web/tmp already exists` during relocation is not a Next.js build error. Do not delete the target directory or retry the relocation to switch startup files. Keep the current registration and use the matching `server.cjs` entry instead. If an earlier move already transferred other files, inspect the checkout before deploying and have the host recover the partial relocation if needed.
3. Copy and edit the deployment settings on the server:

   ```bash
   mkdir -p "$HOME/.config/macertificate"
   cp scripts/deploy.env.example "$HOME/.config/macertificate/deploy.env"
   chmod 600 "$HOME/.config/macertificate/deploy.env"
   ```

   Configure the actual site/API URLs, PHP/Composer binaries, and cPanel Node activation path. `NEXT_PUBLIC_API_URL` must include `/api/v1`; `API_ORIGIN` must be the origin without that suffix. Set Laravel's `FRONTEND_URL` to the frontend origin. Settings live outside Git; `MACERTIFICATE_DEPLOY_CONFIG` can select a different file. Non-Passenger hosts can set `FRONTEND_RESTART_COMMAND` to their process-manager restart command.

   Deployment keeps Node.js 22+ already on `PATH`. If it is unavailable, it looks for a compatible cPanel environment for this checkout and then installed EasyApache/CloudLinux runtimes. `NODE_ACTIVATE` explicitly selects an activation file; `NODE_BIN` explicitly selects a directory containing `node` and `npm` and takes precedence. The script prints the selected binary/version. If your shell shows Node.js 24 but deployment reports an older version, remove or correct a stale override in the deployment settings. cPanel's application runtime should also use Node.js 22 or 24.

4. Deploy the current checkout, then optionally install the server-only hook:

   ```bash
   bash scripts/deploy-pull.sh
   bash scripts/install-deploy-hook.sh
   ```

5. For later releases, pull on the production server:

   ```bash
   git pull origin main
   ```

The optional post-merge hook invokes deployment after a pull updates `main`. The installer sets this checkout to use fast-forward pulls without rebase, so `git pull origin main` runs the hook even if your global Git settings prefer rebase. Run the installer once on the production server; Git does not activate cloned hooks automatically. A GitHub push alone does not deploy, and an already-up-to-date pull does not run the hook. The wrapper never fetches, merges, resets, or discards production edits. It prevents overlapping deployments, skips a successfully deployed commit, and records failed attempts without marking them successful. To retry a failure or apply settings changes to the same commit, run `bash scripts/deploy-pull.sh --force`. Existing custom hooks are preserved; chain the deployment wrapper manually if needed.

Deployment installs locked dependencies, builds standalone Next.js output, copies fonts/public/static assets into the monorepo's `web/.next/standalone/web` directory, updates Laravel migrations/caches, requests a Passenger restart, and checks API and frontend HTTP health. Only successful runs update the last-deployed commit. This is an in-place deployment: a failure does not roll back the checkout, database migrations, or build files. Fix the reported error and retry. Back up the production database before schema updates.

The frontend launcher restores `API_URL` and `NEXT_PUBLIC_SITE_URL` from packaged runtime defaults; hosting environment values take precedence. Keep the checkout and standalone output private behind the Node application. Public variables are compiled into the browser bundle, so changes to `NEXT_PUBLIC_API_URL` require a rebuild. `NEXT_STANDALONE=true` enables standalone output only for deployment; normal local builds remain unchanged.

Production deployment builds with Webpack by default. This supports Next.js's WebAssembly compiler fallback when a shared host's glibc is too old for the native SWC binary; Turbopack requires native bindings. Keep `NEXT_BUILD_BUNDLER=webpack` for that host. Modern servers with working native bindings may select `NEXT_BUILD_BUNDLER=turbopack` in the deployment settings. Use a current Node.js 24 release for the Webpack/Tailwind build; the oldest Node.js 22 releases can fail when loading Tailwind's ESM dependencies. Local development still uses Turbopack.

Deployment regression checks (Git Bash is supported on Windows; production locking requires Linux `flock`):

```bash
python -m unittest discover -s scripts/tests -p 'test_deploy_*.py'
node --test scripts/tests/standalone.test.cjs
```

## Before public launch

AdSense, analytics and publisher identifiers are intentionally unset. The cookie notice only remembers acknowledgment; it is not a certified consent platform. Integrate a Google-certified CMP before enabling ads, add the verified publisher line to `web/public/ads.txt`, and place reserved ad areas away from export controls. Add the operator identity, verified contact channel, and reviewed policies. No external service setup or publication has been performed.

Tool-specific introductions and shared printing guidance are included in all three languages and can be edited in Filament. Native-speaker editorial review and additional distinct artwork are recommended before launch. Test every design on real A4/Letter paper and in multiple PDF viewers. The React and mPDF renderers share coordinates and data but have different CSS/font engines; exact visual parity and physical print QA require review. Pinterest publication, Search Console/AdSense applications, bulk CSV, accounts, payments, worksheets and trackers are not implemented.
