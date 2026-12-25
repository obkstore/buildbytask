---
title: "First Boot and Hardware Checks"
description: "What to verify in firmware and on the first operating-system start before you tune or benchmark a new PC."
category: "Getting started"
date: "2026-12-22"
image: /images/generated/motherboard.webp
readTime: "6 min read"
genericNextStep: true
---

The first successful power-on is a verification step. It confirms that the board can initialize the processor, memory, graphics path and storage before software settings add another layer of variables.

## Begin with a short inspection

Shut down, switch the PSU off and unplug the power cord before touching internal parts. Follow the computer manual to discharge residual power. Never open the power supply. Check the main board power, processor power, graphics-card power and cooler connections. Look for a cable caught in a fan and confirm that the monitor cable is connected to the output you intend to use. Refit the side panel only after the first inspection is complete.

## Read the board’s status signals

Many boards have diagnostic LEDs, a two-digit display or a speaker header. Note the label that remains lit during a failed start. The board manual explains whether that signal points to the processor, memory, graphics or boot device. Write the signal down before changing anything.

If the system starts and restarts once while it trains memory, give it time to finish. If it continues cycling, switch it off, unplug it and test with the simplest supported memory configuration described by the board manual.

## Confirm the firmware inventory

Enter firmware setup and check that the processor model, installed memory and storage device appear. Look for the active memory capacity and the storage mode without changing performance settings. Confirm that the processor cooler fan is detected and that temperatures begin at a sensible idle level for the room.

If the board cannot see a drive, switch off, unplug the PC and reseat it. For an M.2 drive, verify the retaining point and the board socket. For a SATA drive, check both ends of the data cable and the power connection.

## Check the graphics path

The monitor should show a signal from the graphics path you selected. When a discrete graphics card is installed, use its ports for the monitor unless the board and processor documentation says otherwise. With power unplugged, confirm that the card is fully seated and that its power connectors are latched.

Do not interpret the absence of a vendor driver as a hardware failure. Firmware display output can work before the operating system has the final driver installed.

## Install the operating system

Create installation media from Microsoft’s current Windows 11 download page or use the operating system media for your chosen platform. Select the intended storage device carefully. A clean installation can remove existing data from the selected drive.

After the first desktop appears, install the motherboard chipset and networking drivers from the board vendor. Install the graphics driver from the graphics vendor, then restart and confirm that the devices appear without warning icons.

## Make a baseline record

Write down the firmware version, detected memory capacity, storage model, graphics model and operating-system build. Save a screenshot of the firmware inventory if the board supports it. This baseline helps you identify what changed after a future upgrade or setting change.

Check the system at idle, then open one ordinary application. Listen for unusual fan noise and look for sudden restarts, display loss or storage errors. Stop if a component becomes unusually hot or emits an electrical smell.

## If the screen stays blank

Use the [PC troubleshooting guide](/guides/pc-troubleshooting/) and change one thing at a time. Start with power and seating, then test the memory configuration recommended by the board manual. Keep the diagnostic signal and each result in your notes.

For a complete software setup, continue to [BIOS and operating-system setup](/guides/bios-and-os-setup/).

## Technical references

- [Microsoft Windows 11 installation media](https://www.microsoft.com/en-us/software-download/windows11)
- [ASUS motherboard BIOS support](https://www.asus.com/us/support/faq/1044348/)
- [Intel PC building guide](https://www.intel.com/content/www/us/en/gaming/resources/how-to-build-a-gaming-pc.html)

