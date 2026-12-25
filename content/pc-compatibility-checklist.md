---
title: "PC Compatibility Checklist"
description: "A practical pass through sockets, memory, clearances, power and firmware before you order a custom desktop."
category: "Getting started"
date: "2026-12-22"
image: /images/generated/motherboard.webp
readTime: "7 min read"
genericNextStep: true
---

Compatibility is a relationship between parts. A component can be excellent on its own and still be the wrong choice for the board, case or power supply around it. Use this checklist after you have a draft parts list and before you commit to an order.

## Lock the platform first

Write down the exact processor model and motherboard model. Confirm that the socket matches, then check the motherboard support list for the processor and the firmware version it requires. This catches a platform mismatch before any other part is selected.

Check the memory generation next. A board designed for one memory generation cannot accept a different module type simply because the capacity looks right. Look at the board manual for supported capacities, slot order and any restrictions that appear when all slots are populated.

## Check the physical envelope

The case, cooler and graphics card must fit as a group. Record the cooler height, graphics card length and thickness, radiator size if you are using liquid cooling, and the power-supply length. Compare each measurement with the case manufacturer’s clearance notes.

Pay attention to the space around the first expansion slot. A thick graphics card can cover adjacent slots or make a front-mounted radiator impossible. A tall memory heat spreader can also interfere with a large air cooler. The manual and the manufacturer’s technical drawing are the right places to verify these relationships.

## Verify the power path

List every power connection that the processor, graphics card, board, storage and case accessories require. Match the connectors to the power supply’s own cables and documentation. Use only the cables supplied with this exact PSU or replacements the manufacturer explicitly approves for its model and revision. Matching plugs do not guarantee matching pinouts. [Corsair’s modular cable guidance](https://www.corsair.com/us/bp/explorer/diy-builder/power-supply-units/are-psu-cable-universal/)

Use the graphics-card and processor manufacturer guidance as the starting point for power capacity. Leave room for the rest of the system and for a planned upgrade. A whole-computer energy record can provide context, but it cannot replace guidance for the exact components you are choosing.

## Check storage and expansion together

Read the board manual’s storage table. Some M.2 sockets share lanes with SATA ports or expansion slots. Note which ports remain available after your primary drive is installed. Confirm the drive length and the location of any motherboard heatsink before you place the drive in the slot.

Do the same for add-in cards. List the network adapter, capture card, sound card or storage controller you may add later. Make sure the board has an appropriate slot and that the case leaves space for the card’s cooler.

## Confirm the external connections

Your monitor, network, audio and USB devices should have a clear connection path. Check whether the processor has integrated graphics before planning to use the motherboard’s display outputs. A system with a discrete graphics card normally connects the monitor to that card.

For wireless networking, confirm whether the board includes the feature or needs an adapter. Check the antenna connection and the operating-system support before you assume the device will work on the first boot.

## Final compatibility table

| Check | Record | Where to verify |
| --- | --- | --- |
| Processor platform | Socket and supported firmware | Motherboard support list |
| Memory | Generation, kit layout and capacity | Motherboard manual |
| Cooler | Socket mounting and height | Cooler and case specifications |
| Graphics card | Length, thickness and connectors | Card and case specifications |
| Storage | Interface, length and shared lanes | Motherboard storage table |
| Power | Connectors and manufacturer guidance | Power-supply and component manuals |
| Case | Board form factor and mounting points | Case manual |
| Software | Operating-system and driver support | Vendor support pages |

Save the links and the date of each check. If a product page changes, you will know which decision needs another look.

## Continue the build plan

Move from this checklist to [assembling a desktop PC](/guides/assemble-a-desktop-pc/), then use the [first-boot hardware checks](/guides/first-boot-hardware-checks/) when the machine is ready to power on.

## Technical references

- [Intel PC building guide](https://www.intel.com/content/www/us/en/gaming/resources/how-to-build-a-gaming-pc.html)
- [AMD Ryzen processor installation](https://www.amd.com/en/resources/support-articles/faqs/CPU-Install.html)
- [ASUS motherboard support and BIOS guidance](https://www.asus.com/us/support/faq/1044348/)

