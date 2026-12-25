---
title: "How much RAM does your Docker lab need?"
description: "Measure an editor, containers and virtual machines together before choosing a memory upgrade for programming classes."
category: "Builds"
series: "Programming / Lab planning"
date: "2026-12-19"
image: /images/generated/ram.webp
readTime: "2 min read"
build: "it-vm-lab-reference"
---

Measure the busiest ten minutes of a normal assignment. You need enough memory to run your editor, browser, services and any separate virtual machines at the same time. A count of how many containers you launch tells you very little about their size.

## Recreate an actual lab

Start with the applications you normally leave open, including the video call if your lab meets online. Note total memory in use in your operating system. Start your database and web service, load the class dataset, then run your test suite. Record the highest total you see and whether switching applications becomes sluggish.

Run `docker stats` during the test. The [Docker stats reference](https://docs.docker.com/reference/cli/docker/container/stats/) explains the per-container usage and limit columns. Use them to identify the service that grows during the test. The limit tells you how much that container may use. Several services can share the same underlying pool.

## Work through a memory budget

Imagine your host is already using 7 GB with the containers running. Your assignment also requires two separate virtual machines configured for 4 GB each. Planning for both allocations brings the total to 15 GB before extra overhead or a new browser tab. A 16 GB system has little margin in this example.

Avoid double counting. If you measured total host use with both guests already active, adding the guest allocations again would exaggerate demand.

| Observation | Next check |
| --- | --- |
| One container hits its limit while the host has space | Check the service's configured limit. |
| Host memory is nearly full during every test | Compare a larger kit with running fewer guests together. |
| Memory is available but image builds stall | Inspect free storage and disk activity. |

## Before ordering RAM

On Windows with the WSL 2 backend, check the utility VM limits described in [Docker Desktop settings](https://docs.docker.com/desktop/settings-and-maintenance/settings/). A restrictive allocation may persist after a hardware upgrade.

Use the [IT build filter](/category/it-programming/) to find machines with enough reported capacity. The 32 GB plan illustrates a memory budget. Time your own database import or test suite before choosing a CPU.
