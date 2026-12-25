---
title: "BIOS and Operating-System Setup"
description: "A measured setup sequence for firmware updates, boot configuration, drivers, backups and safe first changes."
category: "Getting started"
date: "2026-12-22"
image: /images/generated/motherboard.webp
readTime: "8 min read"
genericNextStep: true
---

Once the hardware is detected, set up firmware and the operating system in small, reversible steps. The goal is a stable baseline that you can restore when a later change causes trouble.

## Record the starting state

In firmware setup, record the board model, firmware version, processor, memory capacity, storage devices and boot order. Take a photo or save the information in a text file. Keep the board manual and the exact firmware support page open while you work.

## Protect existing files and encrypted drives

Back up important files to a separate device and test that you can restore a file. Check whether BitLocker or device encryption is enabled. Retrieve the recovery key and keep a copy somewhere accessible without this PC. For manual firmware updates, follow [Microsoft’s BitLocker guidance](https://learn.microsoft.com/troubleshoot/windows-client/windows-security/suspend-bitlocker-protection-non-microsoft-updates) to suspend protection when required, then resume it and verify protection after restarting. On managed PCs, contact IT first.

## Decide whether a firmware update is needed

Match the firmware file to the exact board model and hardware revision. Read any prerequisite version requirements. If the board is unstable or power is unreliable, postpone the update.

Read the motherboard vendor’s release notes and compatibility notes. Update when the new firmware adds support you need or fixes a problem that affects your parts. Use the vendor’s documented update method and its power precautions. Do not interrupt the process once it has begun.

After a successful update, enter setup again and confirm the hardware inventory. Firmware updates can return settings to defaults, so review the boot device, fan behavior and memory configuration before you leave setup.

## Configure the boot path

Choose the intended operating-system drive as the first boot device. If you are installing from removable media, select that media for the installation, then return the internal drive to the first position after the installer restarts.

Keep security features at their documented defaults unless your operating system or application has a clear reason to change them. Record every adjustment, including the previous value.

## Install the operating system cleanly

Use current installation media from the operating-system vendor. Confirm the target drive by model and capacity. Deleting or formatting a partition can erase your files. Stop if you cannot identify the correct drive or restore the backup. After the desktop loads, let the system complete its initial updates before you tune performance or install optional utilities.

Use the motherboard support page for chipset, network and audio drivers. Use the graphics vendor for the graphics driver. Reboot when a vendor asks you to, then check Device Manager or the equivalent hardware panel for warning icons.

## Establish recovery points

Create a restore point or an equivalent recovery checkpoint after the essential drivers are working. Turn on a backup workflow before you move important projects onto the new system. A backup on the same internal drive does not protect against drive failure.

Keep a copy of the firmware version, driver versions and major applications in your build notes. This record makes a clean reinstall much easier.

## Add performance settings carefully

Test the unmodified baseline before enabling a memory profile, processor tuning option or fan curve. Change one setting, save it, and use the system for a normal session. If stability changes, return to the last known configuration.

Use the board manual for memory profile names and recovery steps. Do not copy a setting from another system when the processor, board revision or memory kit differs.

## Finish with a health check

Confirm that the operating system sees the correct memory capacity and all storage devices. Check that the monitor runs at its intended mode and that the network, audio and sleep behavior work. Then run the [first-boot hardware checks](/guides/first-boot-hardware-checks/) once more with the software layer installed.

If a setting causes a failure, the [PC troubleshooting guide](/guides/pc-troubleshooting/) gives you a recovery order.

## Technical references

- [ASUS motherboard BIOS guidance](https://www.asus.com/us/support/faq/1044348/)
- [Microsoft Windows 11 installation media](https://www.microsoft.com/en-us/software-download/windows11)
- [Microsoft Windows recovery options](https://support.microsoft.com/en-us/windows/recovery-options-in-windows-31ce2444-7de3-818c-d626-e3b5a3024da5)

