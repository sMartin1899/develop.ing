/**
 * Shared Tailwind classes for the Develop.ing design (colours are defined in
 * app/globals.css). Use these instead of repeating button, card and window
 * styles in each component.
 */

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean-600";

/** Main action: dusty blue. */
export const primaryButton = `inline-flex items-center justify-center rounded-md bg-ocean-600 px-5 py-2.5 font-medium text-white shadow-sm transition-colors hover:bg-ocean-700 ${focus}`;

/** Second action: paper with a soft border. */
export const secondaryButton = `inline-flex items-center justify-center rounded-md border border-line bg-paper px-5 py-2.5 font-medium text-ink transition-colors hover:bg-sage-50 hover:border-sage-300 ${focus}`;

/** Quiet action (Close, Cancel, Remove): text only. */
export const ghostButton = `inline-flex items-center justify-center rounded-md px-4 py-2.5 font-medium text-muted transition-colors hover:bg-sage-50 hover:text-ink ${focus}`;

/** Small pill used for tabs and page links; add `selectedPill` when chosen. */
export const pill = `rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${focus}`;
export const selectedPill = "border-sage-600 bg-sage-600 text-white";
export const unselectedPill = "border-line bg-paper text-ink hover:border-sage-300 hover:bg-sage-50";

/** A paper card. */
export const card = "rounded-lg border border-line bg-paper shadow-sm";

/** Text inputs, selects and text areas. */
export const inputClass = `rounded-md border border-line bg-white px-3 py-2 text-ink placeholder:text-muted/70 focus:border-ocean-500 focus:outline-none focus:ring-2 focus:ring-ocean-100 aria-invalid:border-clay-600 aria-invalid:ring-clay-100`;

/** Modal windows (<dialog>). Add a width class. */
export const dialogClass =
  "m-auto rounded-lg border border-line bg-paper p-6 text-ink shadow-xl backdrop:bg-ink/40 sm:p-8";

/** Error text under a field. */
export const errorText = "text-sm text-clay-700";

/** Table header row. */
export const tableHead = "bg-sage-50 text-sm text-muted";
/** Row divider in tables. */
export const tableRow = "border-t border-line";
