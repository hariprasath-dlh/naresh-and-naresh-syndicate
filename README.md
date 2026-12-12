# Naresh & Naresh Syndicate homepage

## Preview

Use Node.js 24 and run the following commands in the project directory.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open http://localhost:3000. For a production-style preview, run `npm.cmd run build` followed by `npm.cmd start`. The project uses Next.js App Router, TypeScript, self-hosted Barlow Condensed and Manrope, and CSS animation.

## Implementation

- `app/page.tsx` composes the homepage. The introduction, service, search, category gateways, machinery, brands, reviews and footer follow the supplied order.
- `components/` contains navigation, motion controls, search, email copy, section headings, reviews and the local contact-intent event.
- `data/products.json` provides searchable names, categories, aliases, original image paths and unique destination URLs. The category-only entries also power direct navigation.
- `data/reviews.json` preserves the eleven supplied reviews and their original order. The unapproved review section is available for local review. Vercel environments require explicit review approval.
- `app/[...path]/page.tsx` identifies unfinished catalogue and information routes, offers a telephone enquiry and returns 404 for unknown paths.
- `app/layout.tsx`, `app/icon.png`, `app/robots.ts`, `app/sitemap.ts` and `data/environment.ts` implement metadata, favicon and indexing controls. The homepage includes LocalBusiness JSON-LD with contact details and location. Review ratings and hours are omitted.
- Contact links emit a local `machinery-contact-intent` event with the channel and page path. A future consent-aware listener can subscribe. There is no analytics endpoint or enquiry form.

## Original assets and decisions

The initial project directory was empty. The source inventory in `catalog-source.json` maps legacy PHP pages to their original image paths and nearby captions. The display mapping is in the product registry and homepage. Files under `public/images` and `public/img` retain the original server paths.

| Use | Original source |
| --- | --- |
| Company identity | images/logo.png, including the original lettering. The favicon is a transparent crop of its circular emblem. |
| About slideshow | public/images/about-slide-01.webp through about-slide-08.webp, copied from the supplied D-drive originals. Build-time discovery scans public recursively and sorts by numeric filename. |
| Category gateways | images/slides/slide-1.jpg, ironings.jpg, furnitures.jpg and images/home/air-comprosser.jpg |
| Machinery and furniture | images/home/ and img/furnitures/ |
| Supplier ribbon | images/client/1.jpg through 4.jpg, showing Strong H, Tony, Edge Genuine Spares and Veehold. The original website also displays 5.jpg (FDM). Confirm the intended four. |
| Service video | public/images/service-animation.mp4, copied from the supplied original. Muted inline playback follows visibility, pause and reduced-motion settings. |
| Footer | public/images/footer-emblem.png and footer-wordmark.png are transparent derivatives of the original logo. Only the wordmark is white. |

Confirm review attribution and publication rights. The original contact page lists Monday–Saturday as “09.00 to 09.00” and Sunday closed. Confirm the intended AM/PM before publishing hours.

## Research and release

The original company's catalogue and local supplier Cerebro both organize offerings around machine types, finishing equipment and application. This supports a local product-discovery focus. No search-volume or competition figures were obtained. Sources include [the original company](https://nareshandnaresh.com/), [contact details](https://nareshandnaresh.com/contact.php), [Cerebro products](https://cerebro-india.com/products) and [Google Search Central guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide).

Demos allow crawling while requesting noindex, and omit unfinished routes from the sitemap. Vercel previews derive their canonical origin from VERCEL_URL. Set PREVIEW_URL for a custom local preview origin. An approved production build requires SITE_URL=https://nareshandnaresh.com and ENABLE_INDEXING=true. Vercel preview builds retain noindex. Set REVIEWS_APPROVED=true only after checking rights and attribution. Rebuild after changing release flags or media.

A personal, non-commercial demonstration may qualify for Hobby. A commercial client demonstration or business deployment requires eligible hosting. Obtain explicit client approval, confirm domain access and media rights, then enable production configuration. [Vercel Hobby eligibility](https://vercel.com/docs/plans/hobby)

## Verification

The production build and TypeScript checks passed. Headless Microsoft Edge tested horizontal overflow at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 pixels. Browser checks passed for desktop and mobile submenus, Escape dismissal, keyboard search selection, no-results feedback, destination routing, page title, noindex metadata, schema type, exact review text and order, review pause and clipboard copy. All 89 distinct local homepage link/image targets checked returned successful responses. No browser errors appeared during those checks.

Run the browser checks against a running production preview:

```powershell
$env:TEST_URL='http://localhost:3000'
node scripts/verify.mjs
```
Mobile Lighthouse on the local production preview measured Performance 97, Accessibility 100, Best Practices 100 and SEO 69. The SEO audit flagged the intentional demo noindex directive. The full run is saved in lighthouse-report.json. These are local lab measurements.
The homepage refinement passed the production build and Edge regression suite across all nine widths. The updated suite decoded all eight company photos, verified muted inline assembly video playback, checked both carousel arrows and keyboard navigation, measured progress against scroll position, confirmed variable review heights and transparent footer branding, and checked 97 local URLs. SHA-256 hashes matched the supplied originals for all nine media files.
## About page and production routing

The pre-rendered About page is available at `/about-us`. Home and About share the supplier ribbon, review publication gate, footer and business entity. Keyboard users can Tab to each animation's motion toggle and press Space. Pointer hover or active touch pauses the ribbon, and reduced-motion mode shows all four supplier marks together.

On the approved production domain cutover, configure a permanent redirect from the legacy company page `/about.php` to `/about-us` and verify the final canonical URL and sitemap. Preview builds retain noindex. The enquiry button opens the user's email client and the contact button leads to the footer.
## Sewing showroom and enquiries

The 19 product records in `data/sewing.json` retain the Word catalogue's features, model identifiers, specification rows and applications. The 15 family routes keep their existing URLs. The Lockstitch family links to five individual pages, including the original chain-stitch group. Confirm current catalogue values and configurations with the supplier before publication.

The previous local Contact route was a placeholder. The legacy public site lists a third-party theme demo as the form action. The new form uses the business mailbox. By default it opens an editable draft in the visitor's email client. For direct submission, configure server-side RESEND_API_KEY and ENQUIRY_FROM_EMAIL for a verified sending domain. The server posts to the Resend emails endpoint with a fixed business recipient, reply-to address and idempotency key. An accepted provider response is distinct from delivery to an inbox. Email-app handoffs and provider errors do not trigger generate_lead. Verify sender ownership, delivery and spam controls before enabling public direct submission.

Run `node scripts/verify-showroom.mjs` against the local production preview. The suite does not send live email.
