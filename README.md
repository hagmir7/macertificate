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

The frontend needs a Node-capable cPanel application or separate Next.js hosting. Build with `npm ci && npm run build` and serve with `npm start`. A PHP-only host cannot run the Next.js server. Static export is not configured because it would disable the dynamic content path; use a Node host for this version.

## Before public launch

AdSense, analytics and publisher identifiers are intentionally unset. The cookie notice only remembers acknowledgment; it is not a certified consent platform. Integrate a Google-certified CMP before enabling ads, add the verified publisher line to `web/public/ads.txt`, and place reserved ad areas away from export controls. Add the operator identity, verified contact channel, and reviewed policies. No external service setup or publication has been performed.

Tool-specific introductions and shared printing guidance are included in all three languages and can be edited in Filament. Native-speaker editorial review and additional distinct artwork are recommended before launch. Test every design on real A4/Letter paper and in multiple PDF viewers. The React and mPDF renderers share coordinates and data but have different CSS/font engines; exact visual parity and physical print QA require review. Pinterest publication, Search Console/AdSense applications, bulk CSV, accounts, payments, worksheets and trackers are not implemented.
