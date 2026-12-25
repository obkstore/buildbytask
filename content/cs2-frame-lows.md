---
title: "Counter-Strike 2 frame pacing and 1% lows"
description: "Use a repeatable CS2 demo to check slow frames before spending money on a faster graphics card."
category: "Getting started"
series: "CS2 / Frame pacing"
date: "2026-12-19"
image: /images/generated/monitor.webp
readTime: "2 min read"
build: "gaming-rtx4080-reference"
---

A smooth average can hide a hitch just as you clear a doorway. Before changing a component, use a recorded demo to see whether a slow frame recurs at the same point.

## Run your own test

Pick a short section containing both a quiet corridor and a busy exchange. Keep the game build, demo, playback speed, resolution, refresh rate, frame cap and capture tool fixed. Close downloads. Warm up once, then capture the same section three times.

| Check | What to record |
| --- | --- |
| Average FPS | How many frames were displayed per second over the full interval? |
| 1% low | Which calculation does your tool use? A percentile threshold and the average of the slowest frames can give different answers. |
| Frame-time graph | Where do long frames cluster? Compare their timestamps with smoke, movement and other events. |

## Interpret the result

At 144 frames per second, evenly spaced frames would be about 6.94 ms apart (1,000 ÷ 144). That is a target for comparison. A spike well above it can still happen in a run with a high average.

Lower the rendering resolution alone. If the same spikes persist, look at CPU load and background activity. If the problem occurs only on live servers, check latency and packet loss separately. A recorded demo cannot recreate the network conditions of the match.

Compare [memory pressure during games](/guides/gaming-ram/) and [Intel PresentMon capture tools](https://game.intel.com/us/intel-presentmon/).
