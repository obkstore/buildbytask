# PC Build Data Pack: instructions for Codex
Researched: 2026-12-22. Source list and licenses: data_sources.json

## Goal
Add a data-driven PC building section to the project, serving five audiences:
gaming, IT/programming, engineering, creative, everyday student.
All pages are free to read. Assume the site may earn affiliate income (commercial use).

## Hard rules
1. Use only sources with "use": "yes" or "conditional" in data_sources.json. Never use "no".
2. Before importing, open the license page. If it differs from data_sources.json, stop and report.
3. Never invent, estimate or fill in benchmark numbers, FPS, prices or specs.
4. Show FPS only together with the exact build it was measured on. No source here provides FPS.
5. Every page shows: source name, link, license, download date, and what was changed.
6. Keep each source in its own table/file. Do not merge ODbL or CC BY-SA data with other data.
7. Do not copy product images, game art or game descriptions.

## Work order (finish and test one step before the next)
1. Inspect the existing project. Keep its stack (ask if there is no project; default React + Node).
2. Write scripts/fetch/<source_id> for each dataset. Save raw files to data/raw/ (git-ignored),
   with URL, date and SHA-256 in data/manifest.json.
3. Read the real columns first and write data/schema/<source_id>.md. Do not assume column names.
4. Clean into data/processed/ as small JSON files. Aggregate large data at build time.
   Show the sample size for every median; hide groups with fewer than 30 samples.
5. Build the pages below, one at a time.
6. Add a /sources page generated from data_sources.json.
7. Add tests: parsing, median calculation, attribution present on every data page.

## Pages
- Creative: "Render speed per dollar". Blender median score by GPU/CPU, same Blender version only.
  The user types the price; do not scrape prices.
- Student: "What will this computer cost to run?" ENERGY STAR energy figures x the user's
  electricity rate. These are whole certified computers, not separate components.
- IT/programming: "What developers use" from the 2026 Stack Overflow survey (OS, languages, tools).
  Any hardware advice drawn from it must be labelled as our opinion, not survey data.
- Gaming: "Genre and release trends" from the Steam dataset. No FPS or "can it run" claims.
- Engineering: a guide page plus CPU render results as a multi-core reference only.
  State clearly that this is not a CAD or simulation benchmark.
- Guides: original step-by-step assembly pages. If text is adapted from Wikibooks,
  publish that page under CC BY-SA with attribution, and check it for outdated hardware.

## Done when
Build and tests pass, every number traces to a file in data/manifest.json,
and you list anything skipped and why.
