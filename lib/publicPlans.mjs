// Existing category routes remain useful without importing the unlicensed test rigs.
const ram='kingston-fury-beast-32-gb-ddr5-kit'
const base=['board-am5',ram,'ssd-large']
const workstation=['amd-ryzen-9-7950x3d',...base,'noctua-nh-d15s','fractal-design-torrent']
const plans={
  'gaming-rx6600-reference': [
    ['cpu-am4','board-am4','kingston-fury-beast-16-gb-ddr4-kit','amd-radeon-rx-6600','ssd-large','psu','case'],
    'Start with a 1080p display and the games you actually play. A reused AM4 board can free up budget for a graphics card. Check its CPU support list and confirm that the monitor is connected to the RX 6600.',
    'Try a short run at your normal settings, then lower the render resolution alone. If frame times barely change, check the frame cap and processor load before spending more on graphics.',
    '/guides/rx6600-pubg/'],
  'gaming-rtx4070-reference': [
    ['amd-ryzen-7-9800x3d',...base,'nvidia-geforce-rtx-4070','noctua-nh-d15s','fractal-design-torrent','benchmark-psu-seasonic-prime-px-750'],
    'Use 1440p as a display target. Check the board BIOS version for this AM5 processor and compare the exact graphics card length with the front fans installed.',
    'Check the card vendor’s power recommendation and cable requirements. Start with ray tracing disabled and compare one repeatable scene before enabling additional effects.',
    '/guides/cyberpunk-rt/'],
  'gaming-rtx4080-reference': [
    [...workstation,'nvidia-geforce-rtx-4080','asus-rog-thor-platinum-iii-1200-w'],
    'Price the graphics card and display together. This large enclosure and high-output power supply illustrate a roomy configuration. A less costly supply may meet the exact card and CPU requirements.',
    'Allow room beside the GPU for its power cable and check that the cooler clears the memory. Record your normal display settings and compare frame times across several runs.',
    '/guides/cs2-frame-lows/'],
  'it-vm-lab-reference': [
    ['cpu-am5',...base,'psu','case'],
    'Budget 32 GB across the host, editor, browser and guest machines. This plan uses integrated graphics so a discrete GPU can wait until the course requires one.',
    'Check whether the lab requires nested virtualization. Reserve storage for images and snapshots and test a restore before depending on a snapshot.',
    '/guides/docker-lab/'],
  'it-large-lab-reference': [
    [...workstation.filter(id=>id!==ram),'lab-memory','benchmark-psu-seasonic-prime-px-750'],
    'Size a 48 GB lab by listing the host and every guest that must stay active together. For a 2 × 24 GB kit, check the board memory list and firmware for the exact part number.',
    'Leave space for virtual disks to grow. If projects involve short-lived containers, measure image and volume usage separately before increasing the SSD budget.',
    '/guides/docker-lab/'],
  'engineering-coursework-reference': [
    [...workstation,'benchmark-psu-seasonic-prime-px-750'],
    'Use the 32 GB kit as a starting point for numerical coursework. Size the largest array and temporary copies before choosing a final capacity.',
    'This plan uses processor graphics. Check the department’s requirements for certified graphics, drivers and licensed add-ons before choosing it for CAD.',
    '/guides/matlab-coursework/'],
  'creative-editing-reference': [
    [...workstation,'nvidia-geforce-rtx-4070','benchmark-psu-seasonic-prime-px-750'],
    'Start with a representative project and record its codec, timeline resolution and cache size. Confirm acceleration support in your editor before buying the GPU.',
    'The SSD covers working files only. Plan a separate backup and test a proxy workflow if full-resolution footage interrupts playback.',
    '/guides/premiere-storage/'],
  'everyday-vega-reference': [
    ['amd-ryzen-5-3400g','kingston-fury-beast-16-gb-ddr4-kit'],
    'Check an existing Ryzen 5 3400G desktop before replacing it. Keep the original compatible board and check its memory list. A newer AM4 board may lack support for this processor.',
    'Check operating system support and drive health. Back up your documents before moving data. Account for the existing enclosure, power supply, storage and cooling when comparing replacement costs.',
    '/guides/student-storage/']
}
export function publicPlan(build) {
  if (!build.benchmarkBuildId) return build
  const [parts,why,check,guide]=plans[build.id]
  return {
    id:build.id, name:build.name.replace('reference ·','plan ·').replace(' GB reference',' GB plan'),
    targetUser:build.targetUser, categoryIds:build.categoryIds, budgetTier:build.budgetTier.replace(' reference',' target'),
    isSample:true, parts, explanation:why+'\n\n## Before buying\n\n'+check+
      '\n\nThis is an illustrative parts plan. Confirm cooling, firmware, connectors and fit, then include the operating system, display and accessories in your budget. Performance depends on your own workload.\n\n[Work through the planning guide]('+guide+')'
  }
}
