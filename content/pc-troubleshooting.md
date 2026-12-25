---
title: "PC Troubleshooting Guide"
description: "A one-change-at-a-time method for blank screens, failed boots, instability, heat, noise and software errors."
category: "Getting started"
date: "2026-12-22"
image: /images/generated/hero-bench.webp
readTime: "8 min read"
genericNextStep: true
---

Troubleshooting works best as a controlled experiment. Write down the symptom, the last change and the diagnostic signal before you touch a part. Then test the simplest explanation first.

## A blank screen or failed start

First check the outlet, external power cord, rear switch, display input and monitor cable with the case closed. Record any diagnostic light or beep code. Allow time for memory training as described in the board manual. If there is smoke, a burning smell or visible damage, stop and seek professional service.

Shut down, switch the PSU off and unplug the power cord before touching internal parts. Follow the computer manual to discharge residual power. Never open the power supply. Check the board and CPU power leads, graphics connectors and memory. Try one memory module in the slot recommended by the board manual. Clear tools, secure the enclosure and reconnect power only for the test. Repeat the shutdown and unplugging steps before every change.

## A drive is missing

Enter firmware setup and see whether the drive appears there. If it does not, shut down, unplug the PC and reseat the drive or replace the data cable. Check the motherboard manual for shared lanes that can disable a port when another socket is populated.

If firmware sees the drive but the operating system does not, inspect the storage and partition tools. Do not initialize a drive that contains files you need until you have confirmed the backup.

## Instability after a setting change

Before resetting firmware, confirm you can access the drive encryption recovery key. Return the last firmware change to its previous value. If the board cannot reach setup, use the documented recovery or clear-settings method. Recheck the memory profile, processor tuning and fan curve separately rather than restoring several settings at once.

Run a normal workload after each change. A system that fails only when several applications are open may need a memory or cooling investigation rather than a graphics change.

## Heat or unexpected fan noise

Check that every cooler fan spins and that the pump cable, if present, is connected to the header named by the cooler manual. Inspect the cooler mounting and the case airflow path. Remove a front or side panel only as a short diagnostic test, since an open case changes the normal airflow pattern.

Clean dust filters and verify that no cable blocks an intake or exhaust. If temperatures rise sharply after a cooler installation, shut down, unplug the PC and inspect the protective film, mounting pressure and thermal material.

## Driver or application errors

Record the application version, operating-system build and driver version. Check the vendor support page for a known issue and reinstall the driver using the vendor’s documented method. Avoid installing several tuning utilities while you investigate because they can change the same settings.

When an application fails after an update, compare its requirements with the installed hardware and operating system. Keep the old working installer or restore point if the vendor provides one.

## Network and audio problems

Check the physical cable, antenna and selected output first. Then inspect the operating system’s device list for a warning icon. Install the board vendor’s network or audio driver before trying third-party utilities. If only one application has a problem, check its own device selection.

## Build a useful incident note

Use a short template with the symptom, date, recent change, diagnostic signal, tests performed and result. This prevents circular troubleshooting and makes a support request much easier to answer.

For a new system, revisit the [first-boot hardware checks](/guides/first-boot-hardware-checks/). For an upgrade decision, read [planning PC upgrades](/guides/planning-pc-upgrades/).

## Technical references

- [Microsoft Windows recovery options](https://support.microsoft.com/en-us/windows/recovery-options-in-windows-31ce2444-7de3-818c-d626-e3b5a3024da5)
- [Microsoft Windows device troubleshooting](https://support.microsoft.com/en-us/windows/update-drivers-manually-in-windows-ec62f46c-ff14-c91d-eead-d7126dc1f7b6)
- [AMD processor installation guidance](https://www.amd.com/en/resources/support-articles/faqs/CPU-Install.html)

