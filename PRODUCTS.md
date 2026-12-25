# Managing products in Build by Task

Edit [products.json](content/data/products.json) once per product. The static export uses it for custom parts lists, matched benchmark hardware and guide shopping buttons. The former parts.json entries kept their IDs.

## Change a product

1. Find the product by name or ID. For example, search for amd-radeon-rx-6600.
2. Set affiliateUrl to the approved HTTPS Amazon.com product link or amzn.to link when you want an exact product page. Use null to remove an exact listing. A published product will still have a search fallback. No prices are needed. Products with a manufacturer source and a non-example kind receive a generated Amazon search fallback when affiliateUrl is null. The AMAZON_ASSOCIATES_TAG build setting fills in missing tags on full Amazon.com URLs and on generated Amazon search fallbacks. Existing tags and short links are left alone.
3. Edit name, shortSpec and image. For every new product, guide or custom build, generate the image through the project's Magnific workflow and save the local asset under public/images/generated. Use a path such as /images/generated/gpu.webp and keep the UI label illustrative. Use an exact product photograph only when you have verified commercial rights and have added its credit record. Keep isSample true for examples. Confirm the actual product variant and listing before activating a link.
4. Run `npm run validate:data`, then `npm run build`. Deploy the regenerated out folder. A local file change alone does not update a published static site.

### Specification requirements

Every product must have a matching entry in `content/data/productSpecs.json`. The build rejects a product when its category fields are missing. The required fields are:

- CPU: socket, cores, threads, memory support and a power value such as Default TDP or Processor base power.
- GPU: VRAM, memory bus, graphics power, and suggested system PSU.
- Motherboard: socket, memory slots, board size and chipset.
- RAM: capacity, generation and kit size.
- SSD: capacity, interface and format.
- PSU: output, efficiency and format.
- Case: board support, GPU clearance, cooler height and PSU format.
- Cooler: height and supported sockets.
- Monitor: panel, resolution, refresh rate and inputs.
- Laptop: brand, model, processor, memory, storage, display, graphics and operating system. Extra laptop fields include wireless, battery, ports and weight.

The laptop source file retains the original inventory. Only reviewed configurations appear on /laptops/ and in search. Review candidates with publication set to hold in productSpecs.json. Unverified benchmark details may contain guessed values. Never use them as evidence.

1. Match the manufacturer's model, SKU or documented options. Correct the name and all compatibility fields together. Remove unsupported claims and any ranking, rating, review count, sales or price fields. Provide a model-specific manufacturer URL in source, plus original use and check text.
2. Use kind Configuration for laptops. Use Model, Model family or GPU family for hardware. Remove the publication hold only after comparing the full configuration with the source. Do not set an affiliate URL on a held item. Benchmark sync and enrichment leave candidates on hold.
3. To import reviewed laptop records, use npm run add:laptops -- reviewed.json --dry-run with an array of objects containing product and detail. The product object matches products.json and detail matches its productSpecs.json entry. Omit --dry-run to apply the validated file. Running without a file reports counts.
4. Run npm run check. Confirm search results, the exact model, mandatory specifications, variant limitations and product image. A passing structural check cannot establish that a retailer listing is correct.

Only activate shopping links for an enrolled account and approved site. Verify the final product and tag of every short link manually. Plain Amazon URLs without a tracking tag are treated as ordinary links. Short links are conservatively labelled as paid. Review the [US program policies](https://affiliate-program.amazon.com/help/operating/policies) and [disclosure guidance](https://affiliate-program.amazon.com/help/node/topic/GHQNZAU6669EZS98) before activation.

## Batch-import affiliate links

Put one mapping per line in a text file. Use a stable product ID or the exact product name, followed by a tab, pipe or comma, then the ordinary Amazon URL.

```text
amd-radeon-rx-6600    https://www.amazon.com/dp/EXAMPLE001
Nvidia GeForce RTX 4070 | https://www.amazon.com/dp/EXAMPLE002
```

Run `npm run import:affiliate-links -- affiliate-links.txt`. The importer matches IDs, names and legacy labels, validates every Amazon destination, updates `content/data/products.json`, runs `npm run check`, and restores the original file if the check fails. JSON is also accepted as an object keyed by product ID or as an array containing `id` or `name` and `url` fields.

Use `--no-check` only when preparing several batches. Run `npm run check` before committing the final batch. The importer stores the destination URL without adding your Associates tag. `AMAZON_ASSOCIATES_TAG` adds the approved tag during the build.

Run `npm run sync:benchmarks` when the benchmark CSV receives new component names. It adds missing benchmark-reference products and specifications for GPUs, CPUs, motherboards, RAM, SSDs, PSUs, coolers and cases using the existing generated category images. Then run `npm run enrich:specs` to apply the researched reference specifications. GPU, CPU, PSU and motherboard benchmark entries fail validation until their required compatibility fields have researched values.

## Add or reuse a product

- Copy a similar entry in products.json. Give it a unique, stable lowercase ID, and clear inherited links, legacyLabels and benchmarkNames before entering its own values.
- For a custom build, include its ID in the parts list in [builds.json](content/data/builds.json). Reuse the same ID in other builds.
- For a new guide, put `::amazon[amd-radeon-rx-6600]` on a line by itself, replacing the ID as needed. Existing shopping markers use the original label in legacyLabels. Their old embedded URLs are ignored.
- Archived benchmarkNames remain available for local research. Only the reviewed plans in lib/publicPlans.mjs supply public parts for the eight former reference routes.
- Never add shopping links to gpu_benchmarks.csv. Gaming measurements match benchmarkBuildId and benchmarkGpuId independently of the product catalog.

## Edit guidance

- [builds.json](content/data/builds.json) contains titles, target users, full explanations and workloadNotes.
- [buildAdvice.json](content/data/buildAdvice.json) contains category-specific spending advice and fit explanations, style tags, review information and the shared checklist.
- [categories.json](content/data/categories.json) contains category descriptions and priorities. [suitability.json](content/data/suitability.json) and [apps.json](content/data/apps.json) cover application assessments and requirements.
- [learning.json](content/data/learning.json) contains beginner lessons, common mistakes and weekly questions. Longer guides live in content/*.md. The two original build guides use their approved builds.json explanations.
- The public export omits demo fixtures. Keep affiliateUrl null for search-only listings.

## Product photographs

The optional entries in [productPhotos.json](content/data/productPhotos.json) are keyed by product ID. A local photograph from this file replaces the default illustration in Products and the build picker. A custom image in products.json takes precedence. Keep the original placeholder path there for photos managed through the credits page.

For a licensed photo, save a local copy in public/images/products and add the exact image path, depicted variant, creator, original title, source page, license name and terms URL. Include the original video URL for a still. Verify commercial use and any attribution or sharing requirements before publication. Remove or update the credit entry when replacing a model. Rebuild and check /photo-credits/ as well as the product page. Generated Magnific category images do not replace this credit record and must remain clearly illustrative. Laptop records use two generated Magnific product visuals. Silver business and student models use `/images/generated/laptop-business.webp`. Dark gaming and creative models use `/images/generated/laptop-gaming.webp`. These visuals are illustrative category images and do not claim to depict the exact seller SKU.

Run `node --test tests/productPhotos.test.mjs` after the static build to verify that the credited files appear in the exported site.
