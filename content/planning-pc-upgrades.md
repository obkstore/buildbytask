---
title: "Planning PC Upgrades"
description: "A decision framework for finding the limiting part, checking platform dependencies and staging an upgrade without stranded components."
category: "Getting started"
date: "2026-12-22"
image: /images/generated/hero-bench.webp
readTime: "7 min read"
genericNextStep: true
---

An upgrade should answer a specific problem. Start with the task that feels slow, the game that misses its target or the application that runs out of memory. Then collect evidence before selecting a part.

## Describe the limit

Write down when the problem appears. Does it happen during a game, an export, a compile, a virtual machine session or a large project? Note the resolution, application version, active background tasks and whether the system is hot or noisy. A repeatable symptom gives you a better starting point than a component ranking.

## Protect the existing system

Back up important files to a separate device and test that you can restore a file. Check whether BitLocker or device encryption is enabled. Retrieve the recovery key and keep a copy somewhere accessible without this PC. For manual firmware updates, follow [Microsoft’s BitLocker guidance](https://learn.microsoft.com/troubleshoot/windows-client/windows-security/suspend-bitlocker-protection-non-microsoft-updates) to suspend protection when required, then resume it and verify protection after restarting. On managed PCs, contact IT first.

Shut down, switch the PSU off and unplug the power cord before touching internal parts. Follow the computer manual to discharge residual power. Never open the power supply.

## Separate platform changes from drop-in changes

A drop-in upgrade keeps the socket, memory generation, power path and cooler arrangement. A platform change can require a new motherboard, memory kit, cooler mounting hardware and operating-system work. Identify the dependency chain before comparing individual products.

Read the motherboard processor support list and the firmware notes. Check whether the current power supply has the connectors for the proposed graphics card. Confirm that the case can accept the new card or cooler before you assume a larger component will fit.

## Find the limiting resource

Observe the system while the problem occurs. A processor that is fully occupied while the graphics card has headroom points toward a different decision from a graphics card at its limit. Memory pressure and storage activity can also change the result. Treat a single monitor reading as a clue and reproduce the behavior more than once.

For creative and engineering work, identify whether the application uses the graphics card, processor, memory or storage during the step that matters. For programming, look at the number of tools and virtual machines open together. For student use, reliability and storage protection may matter more than a part that improves a task you rarely perform.

## Stage the purchase

Buy a part that solves the measured limit without forcing unrelated replacements. If the next step is a platform change, plan the motherboard and memory together. If the graphics card is the limit, confirm the power supply and case first. If memory is the limit, check the board’s supported kit layouts before adding modules to an existing kit.

Keep the old part until the new system has passed its baseline checks. This gives you a known-good fallback when a firmware or driver problem appears.

## Re-test the same task

Use the same project, game scene or application workflow before and after the upgrade. Record the software version, settings and test build. Do not mix results from different builds into one ranking. A change that helps one task may leave another unchanged.

When a result is inconclusive, return to [PC troubleshooting](/guides/pc-troubleshooting/) and verify cooling, drivers and storage before buying another part.

## Keep an upgrade map

Write the current socket, memory generation, board expansion layout, power-supply model, case clearances and storage connections in one place. Add a short note for the next likely change and the dependency it creates. This turns future research into a quick compatibility check.

The [PC compatibility checklist](/guides/pc-compatibility-checklist/) is a useful final pass before ordering any upgrade.

## Technical references

- [Intel PC building guide](https://www.intel.com/content/www/us/en/gaming/resources/how-to-build-a-gaming-pc.html)
- [AMD processor support and installation](https://www.amd.com/en/resources/support-articles/faqs/CPU-Install.html)
- [ASUS motherboard support](https://www.asus.com/us/support/faq/1044348/)

