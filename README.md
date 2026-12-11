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

The project directory was empty. The source inventory in `catalog-source.json` maps legacy PHP pages to their original image paths and nearby captions. The display mapping is in the product registry and homepage. Files under `public/images` and `public/img` retain the original server paths.

| Use | Original source |
| --- | --- |
| Company identity | images/logo.png, including the original lettering. The favicon is a transparent crop of its circular emblem. |
| About slideshow | images/about/3.jpg and 4.jpg from the original About page. These show machinery. The slideshow uses the client's sequential about-slide-*.webp files automatically when present at build time. |
| Category gateways | images/slides/slide-1.jpg, ironings.jpg, furnitures.jpg and images/home/air-comprosser.jpg |
| Machinery and furniture | images/home/ and img/furnitures/ |
| Supplier ribbon | images/client/1.jpg through 4.jpg, showing Strong H, Tony, Edge Genuine Spares and Veehold. The original website also displays 5.jpg (FDM). Confirm the intended four. |
| Service video | Expected at public/images/service-animation.mp4. The original server returned 404 at the specified URL. The section displays service copy until this file is present at build time. |

Supply the video to inspect its first/last frames, assess looping, and verify mobile playback and reduced-motion presentation. Supply the intended slideshow set if different from the original About photographs. Confirm review attribution and publication rights. The original contact page lists Monday–Saturday as “09.00 to 09.00” and Sunday closed. Confirm the intended AM/PM before publishing hours.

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
