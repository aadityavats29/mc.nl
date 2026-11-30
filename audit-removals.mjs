/**
 * Sitewide removal audit for the 24 Nov 2026 feedback: fetches every public
 * route and searches the rendered HTML for retired labels, the private
 * street address, the old consultation fee wording and obsolete mailboxes.
 */
const BASE = process.argv[2] || 'http://localhost:4321';
const routes = [
  '/', '/althome', '/treatments', '/treatments/haircuts', '/treatments/curls',
  '/treatments/colouring', '/treatments/highlights-lowlights', '/treatments/superloop',
  '/treatments/head-massage', '/treatments/cut-coach', '/treatments/salon-party',
  '/about/philosophy', '/about/hairstylists', '/workshops', '/gallery', '/contact',
  '/book', '/for-businesses/care-homes', '/404-probe-nonexistent', '/sitemap.xml',
];
const patterns = [
  { re: /gracefully\s*grey/i, label: 'Gracefully Grey' },
  { re: /grey[- ]hair transition/i, label: 'grey-hair transitions' },
  { re: /\bgrey\s*plan\b/i, label: 'grey plan' },
  { re: /boeierstraat/i, label: 'street address' },
  { re: /€\s?25 consultation|consultation fee is fully deducted|€25 consultation fee|deducted from/i, label: 'old €25 consultation / deduction wording' },
  { re: />\s*All treatments\s*</, label: '"All treatments" menu row' },
  { re: /explore treatments(?! and prices)/i, label: '"Explore treatments"' },
  { re: /href="\/blog/i, label: 'blog link' },
  { re: /for businesses/i, label: '"For Businesses" label' },
  { re: /corporate salon/i, label: 'Corporate Salon label' },
  { re: /\+31\s?\(0\)6\s?41347401|\+31641347401(?!")/, label: 'full phone number in page text' },
  { re: /wednesday, friday and saturday/i, label: 'weekday opening list' },
  { re: /maisoncoifure\.com|maisoncoiffure\.com/i, label: 'obsolete .com mailbox' },
];
let findings = 0;
for (const r of routes) {
  const res = await fetch(BASE + r, { redirect: 'manual' });
  if (res.status >= 300 && res.status < 400) { console.log(`${r} -> ${res.status} ${res.headers.get('location')}`); continue; }
  const html = await res.text();
  // ignore what's inside wa.me links (the number must exist in the deep link itself)
  const visible = html.replace(/https:\/\/wa\.me\/[0-9]+/g, 'WA_LINK').replace(/tel:\+?[0-9]+/g, 'TEL_LINK');
  for (const p of patterns) {
    const m = visible.match(p.re);
    if (m) {
      const i = visible.search(p.re);
      console.log(`MATCH ${r}: [${p.label}] …${visible.slice(Math.max(0, i - 80), i + 100).replace(/\s+/g, ' ')}…`);
      findings++;
    }
  }
}
console.log(findings === 0 ? 'AUDIT CLEAN' : `AUDIT: ${findings} matches to review`);
