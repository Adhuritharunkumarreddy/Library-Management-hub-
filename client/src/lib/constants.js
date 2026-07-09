// Shared constants and small date/format helpers used across components.

export const LOAN_DAYS = 14;
export const FINE_PER_DAY = 0.25;
export const FINE_CAP = 10;

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const addDays = (iso, n) => {
  const d = new Date(iso + "T00:00:00");
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};

const dateOnly = (isoLike) => new Date(isoLike).toISOString().slice(0, 10);

export const daysBetween = (a, b) => {
  const d1 = new Date(dateOnly(a) + "T00:00:00");
  const d2 = new Date(dateOnly(b) + "T00:00:00");
  return Math.round((d2 - d1) / 86400000);
};

export const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

/* ------------------------- Color system ------------------------- */
/* Every category gets a vivid gradient "spine" color. The same six
   gradients run through the nav, the stat cards and the catalog
   spines — a color-coded shelving system, just brighter. */

export const SPINE_PALETTE = [
  { from: "#5B47E0", to: "#8B5CF6" },
  { from: "#FF6B6B", to: "#FB7185" },
  { from: "#14B8A6", to: "#34D399" },
  { from: "#FFB020", to: "#FF8A3D" },
  { from: "#38BDF8", to: "#6366F1" },
  { from: "#EC4899", to: "#F472B6" },
];

export const paletteFor = (seed) => {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return SPINE_PALETTE[hash % SPINE_PALETTE.length];
};

export const coverUrl = (isbn) =>
  `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(isbn)}-M.jpg?default=false`;
