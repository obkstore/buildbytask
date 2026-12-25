---
title: "PUBG on the RX 6600 at Medium or Ultra"
description: "Compare presets and resolution separately on the Radeon RX 6600 using a short, repeatable PUBG replay."
category: "Components"
series: "RX 6600 / PUBG"
date: "2026-12-19"
image: /images/generated/gpu.webp
readTime: "2 min read"
build: "gaming-rx6600-reference"
---

Choose a scene with moving players and distant objects. The useful setting is the one that lets you track those targets comfortably on your own display.

## Run your own test

Use a replay from the current patch, starting at the same timestamp and camera angle. Keep render scale at 100%, record the graphics API and hold the frame cap steady. Let the scene load before measuring. Repeat each pass three times.

| Check | What to record |
| --- | --- |
| A · 1920 × 1080 Medium | Write down the average, frame-time spikes and whether you can see a distant player. |
| B · 1920 × 1080 Ultra | Compare against A to see the combined cost of the preset change. |
| C · 2560 × 1440 Ultra | If your screen supports it, compare against B to isolate the resolution change. |

## Interpret the result

A 2560 × 1440 image contains about 78% more pixels than a 1920 × 1080 image. Frame rate depends on the entire pipeline, so use your measured times to judge the difference.

If B feels worse than A, start from Medium and raise one setting at a time. Check shadows, effects and textures separately. If only C feels worse, try lowering render scale while keeping the display at its native resolution. Confirm your choice in a live match.

Review the [RX 6600 reference specifications](/products/amd-radeon-rx-6600/) and [how to read frame-time spikes](/guides/cs2-frame-lows/).
