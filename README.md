# Build by Task

An existing React / Next.js static site with Markdown guides and a JSON-driven build catalog. The current layout, article routes and styling are retained.

## Run and build

Use Node.js 24 and run `npm ci`, then `npm run dev`. Run `npm run build` to generate `out/`. Use build command `npm run check` and output directory `out` on Cloudflare Pages. The check command validates the data, builds the static export, runs the complete test suite against it and verifies local links and assets.

Set `SITE_URL` to the production HTTPS origin for canonical URLs, Open Graph, robots.txt and the sitemap. Cloudflare's `CF_PAGES_URL` is the fallback. Without either variable, local builds use the reserved origin `https://buildbytask.test` to exercise the sitemap and metadata. Rebuild with the public HTTPS origin before publishing. Contact and Ask use `contactEmail` in `lib/site.js`. Ask opens an email draft for the visitor to review and send. `AMAZON_ASSOCIATES_TAG` adds the tag to explicit Amazon.com links and generated Amazon search fallbacks when they do not already have one. You can provide a complete approved affiliate URL in JSON when you want an exact listing.

## Edit the catalog

Public pages use getPublicCatalog in lib/catalog.js. The two starter plans live in content/data/builds.json. Edit the other eight parts lists and workload notes in lib/publicPlans.mjs. Their original test rigs remain private research records. Guides live in content/*.md.

| File | Editable content |
| --- | --- |
| config.json | Budget tier labels and legacy demo settings. |
| categories.json | IDs, names, slugs, descriptions, showsFps and priorities. Only Gaming enables showsFps. |
| builds.json | IDs, names, categoryIds, budgetTier, targetUser, full Markdown explanation, part IDs, tags and isSample. |
| products.json | Shared components and guide items. See [Managing products](PRODUCTS.md) for matching, images, links and required specifications. |
| buildAdvice.json | Fit, spending guidance, style tags, checklists, reviewer and changes. |
| games.json | ID, name, slug, local image path and isSample. |
| performance.json | One record per buildId, gameId and resolution. |
| apps.json | App name, categoryId, requirement summaries as strings or null, official sourceUrl, lastVerified and status. |
| suitability.json | Assessment per buildId and appId, level, note and status. |
| upgrades.json | fromBuildId, toBuildId, status and reasons keyed by part type. |

Keep IDs unique and update references when renaming them. Use the exact part types CPU, GPU, RAM, SSD, PSU, Case, Motherboard and Monitor. Keep one part per type for simple upgrade comparisons. Add budget tiers to config.json in ascending order, then connect adjacent builds in upgrades.json. Changed parts are calculated from the two build lists. New category and build routes are generated from JSON automatically.

Use npm run import:affiliate-links -- affiliate-links.txt to batch-map Amazon URLs by product ID or name. Benchmark sync and enrichment only prepare research candidates. Verify each manufacturer source before clearing a hold.

Every catalog item must have category-specific compatibility fields in `productSpecs.json`. `npm run validate:data` and the static build fail when a normal product is missing those fields. Records marked with publication set to hold are excluded from search, sitemaps, shopping links, the builder and generated profiles. See [the catalog workflow](PRODUCTS.md).

Homepage searches open one ranked list at `/products/?q=…`. Exact model names appear first. The category filter narrows the results without clearing the query. Use **PC Builds & Hardware** for processors, graphics cards, boards, storage, power and peripherals. Use **Laptops** for portable computers with laptop-specific specifications. Laptop records require brand, model, processor, memory, storage, display, graphics and operating system fields. The source file retains 200 laptop records. Only reviewed manufacturer configurations appear. Run npm run add:laptops for counts.

## Preserve the original explanations

The complete original Markdown bodies of study-build and first-build were copied verbatim into builds.json, including their shopping markers. Their original Markdown files remain as the migration reference. The old guide URLs and the new build URLs both render the JSON explanation, so future edits require one JSON change. The migration test compares that explanation to the original file and will need a deliberate update if you later authorize wording changes.

Shopping markers in legacy Markdown do not activate their embedded URLs. The renderer matches their label against a part's name or legacyLabels and uses that part's affiliateUrl. Unmatched markers and missing URLs are omitted. Parts lists may link to Amazon search when an exact link is unavailable. The shopping notice checks both configured URLs and the tracking tag. Supported destinations are HTTPS amazon.com, www.amazon.com and amzn.to.

## Replace sample data

- Replace illustrative parts, specs and local image paths in products.json. Set isSample to false after the part records describe real choices.
- Generate each new product, guide and custom-build image through the project's Magnific workflow and save it under public/images/generated/. Point JSON or guide frontmatter image values to that local path. Use an exact product photo only when it is commercially licensed and credited in productPhotos.json. The original placeholders are in public/images/placeholders/.
- Replace the fictional games in games.json and update performance references. Set game isSample to false for real games.
- Add measured or sourced FPS for each complete build, game and resolution. Record settings, source, sourceUrl and an ISO lastVerified date. Use status verified only after checking the evidence.
- Replace application requirement summaries with the version and operating system you checked. Review the linked official vendor page and record lastVerified and status.
- Replace each sample suitability level and note with your assessment of that build against the stated workload and requirements. Verify both the app record and suitability record.
- Review upgrade explanations and compatibility, then update their status.
- Add your own approved Amazon affiliate URLs after enrollment.
- DEMO_MODE is off. Example records remain available for planning but are excluded from public product routes, the sitemap, search and desktop selection. Illustrative models retain their qualification. Mobile and integrated benchmark components stay out of the desktop builder.

## Performance and comparison behavior

See [benchmark provenance](data/benchmark-sources.json). The local gaming CSV lacks a redistribution record. Its results and rig identifiers must stay out of the export. Archive parser tests still check data integrity.

Run python scripts/prepare-blender.py with the CC0 Blender archive available locally to regenerate data/processed/blender-scores.json. The 4.5.0 comparison uses the median of per-submission sums of samples per minute for three scenes, grouped by exact device name and backend. Refresh the two workstation guide tables and their source file hashes whenever the snapshot changes. The archive is unnecessary for ordinary static builds.

The site links to vendor requirements while an application assessment is unavailable. Ratings and requirement details are shown only after verification.

## Checks

Run `npm run check` for the complete pre-deploy check. It validates the data, builds the generated pages, runs the complete test suite and checks every local link and asset in `out`. Some tests intentionally assert the initial demo fixture and must be updated when you replace its data. Deploy the generated `out` directory to your static host.

## Cloudflare Pages workflow

Connect the GitHub repository to Cloudflare Pages with the production branch set to `main`, the root directory left at the repository root, the build command set to `npm run check`, and the output directory set to `out`. Set `SITE_URL` to the public HTTPS origin in the Production environment. Set `SITE_URL` to the preview URL, or leave Cloudflare's `CF_PAGES_URL` fallback in place, for Preview deployments. Add `AMAZON_ASSOCIATES_TAG` only after the Amazon Associates account and tag are approved.

After that setup, each push to `main` runs the same validation and static checks before deployment. Product and guide edits can be made in the files listed above, then committed and pushed. No component code change is needed for ordinary catalog records. New image assets must follow the project's approved image workflow and be referenced by a local path.
