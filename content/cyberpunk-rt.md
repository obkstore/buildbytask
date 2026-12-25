---
title: "Testing Cyberpunk 2077 ray tracing on an RTX 4070"
description: "Isolate ray tracing, upscaling and frame generation with a repeatable 1440p test on your own PC."
category: "Components"
series: "RTX 4070 / Ray tracing"
date: "2026-12-19"
image: /images/generated/gpu.webp
readTime: "2 min read"
build: "gaming-rtx4070-reference"
---

Start with a save near a reflective storefront. Pick a route you can repeat, or use the built-in benchmark. Record the game version, driver, screen resolution and exact quality preset.

## Run your own test

If you use a 1440p display, start at 2560 × 1440. Keep DLSS Quality fixed and turn off dynamic resolution, path tracing and frame generation. Warm up the scene once. Repeat each pass three times and record the middle result and any large variation.

| Check | What to record |
| --- | --- |
| A · Baseline | Turn ray tracing off. Record the average FPS and frame-time graph. |
| B · One effect | Enable ray-traced reflections if available. Verify that the remaining settings still match A. |
| C · Upscaling | Keep B’s effects and try another DLSS setting. Inspect fine lines and reflections in motion. |

## Interpret the result

For a 60 Hz screen, 1,000 ÷ 60 gives a frame budget of about 16.7 ms. Look for repeated excursions above your target. Note whether the visual improvement in B is worth that change to you.

Run a separate pass with frame generation enabled. Keep its result in a separate column and check input response while aiming or driving. For an ultrawide display, repeat the baseline at its native resolution. A 3440 × 1440 screen adds roughly a third more pixels than 2560 × 1440.

Check the [desktop RTX 4070 configuration](/products/nvidia-geforce-rtx-4070/) and [plan a gaming upgrade](/guides/gaming-pc-guide/).
