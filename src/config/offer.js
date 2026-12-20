// ─────────────────────────────────────────────────────────────
// HOLIDAY OFFER shown on the Offer page (/offer/, /es/oferta/)
// and as the "Offer" link in the main menu.
// Texts live in src/i18n/en.js / es.js (header.offer, offerPage).
// The offer hides itself after `endsOn`. To turn it off early,
// set `enabled: false`. Rebuild + push after any change.
// ─────────────────────────────────────────────────────────────

export const OFFER = {
  enabled: true,
  endsOn: "2027-01-15", // last day of the offer (Chicago time)
};

// Set once the app is running in the browser (see App.jsx).
let appMounted = false;
export function markAppMounted() {
  appMounted = true;
}

// What to show on the first render:
// - while React attaches to a pre-rendered page, copy what that page shows
//   (`selector` present or not), so the HTML matches and nothing flickers;
// - otherwise (server, dev server, moving between pages) use today's date.
export function initialOfferShown(selector) {
  if (typeof document === "undefined" || appMounted) return offerActive();
  const root = document.getElementById("root");
  if (root?.firstElementChild) return Boolean(document.querySelector(selector));
  return offerActive();
}

// true while the offer should be shown
export function offerActive(now = new Date()) {
  if (!OFFER.enabled) return false;
  // Ends at the end of the day, Chicago time (UTC-6 in winter)
  return now < new Date(`${OFFER.endsOn}T23:59:59-06:00`);
}
