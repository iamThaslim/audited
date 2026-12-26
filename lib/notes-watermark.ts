// Draw SHB as outlines so the server and browser use the same lettering
// even when the deployment has no system fonts installed.
export function notesWatermark(pageWidth = 700, pageHeight = 500) {
  const width = Math.min(pageWidth, 700);
  const height = Math.min(pageHeight, 500);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 700 500">
  <g transform="translate(350 250) rotate(-28)" fill="none" stroke-linejoin="round" stroke-linecap="round">
    <defs><path id="SHB" d="M-33 -16 C-43 -27 -61 -21 -61 -10 C-61 4 -32 -3 -32 11 C-32 24 -53 25 -62 16
      M-15 -20 V20 M-15 0 H15 M15 -20 V20
      M33 0 H49 C64 0 64 -20 49 -20 H33 V20 H50 C66 20 66 0 50 0" /></defs>
    <use href="#SHB" stroke="white" stroke-width="11" opacity=".09" />
    <use href="#SHB" stroke="#2838a8" stroke-width="7" opacity=".07" />
  </g>
</svg>`;
}
