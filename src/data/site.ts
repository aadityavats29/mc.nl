/**
 * Shared site facts. Sources: preserved MC master brief (10 Sep 2026) and the
 * client's 24 Nov 2026 feedback (Feedback MC.key + implementation brief).
 * Items marked "unconfirmed" are reproduced from the preserved material and
 * listed in _handoff/HANDOFF.md for owner sign-off.
 *
 * 24 Nov feedback applied here:
 * - The private street address is no longer published anywhere. The public
 *   location is the neighbourhood only, exactly as the client wrote it:
 *   footer "Steiger-eiland Noord or at your place, by appointment only." and
 *   Contact "Steigereiland Noord, Amsterdam-IJburg" (both spellings supplied).
 * - No weekday list in public visit information; days remain only as the real
 *   scheduling constraint inside the booking form's date hint.
 * - Two mailboxes, one configuration source each: general enquiries and
 *   appointment requests. NEITHER IS A VERIFIED, PROVISIONED MAILBOX YET —
 *   confirm spelling, domain and delivery before launch (see HANDOFF).
 */

export const site = {
  name: 'Maison Coiffure',
  tagline: 'Personal attention, honest advice and enough time to do things properly.',
  addressLine: 'Steigereiland Noord, Amsterdam-IJburg', // Contact-page wording, as supplied 24 Nov 2026
  footerVisitLine: 'Steiger-eiland Noord or at your place, by appointment only.', // footer wording, exactly as supplied
  locality: 'Amsterdam',
  areaNote: 'IJburg, Amsterdam',
  phoneDisplay: '+31 (0)6 41347401', // used for WhatsApp deep links only; never shown as page text
  phoneIntl: '+31641347401',
  whatsappBase: 'https://wa.me/31641347401',
  email: 'appointment@maisoncoiffure.nl', // appointment requests; mailbox activation unconfirmed
  emailGeneral: 'info@maisoncoiffure.nl', // general enquiries (client: "maybe info@..."); mailbox activation unconfirmed
  instagram: 'https://www.instagram.com/maisoncoiffure.nl/',
  instagramHandle: '@maisoncoiffure.nl',
  availability: 'By appointment only',
  bookingDays: 'Wednesday, Friday or Saturday', // real scheduling constraint, used in the booking date hint
  walkIns: 'Walk-ins cannot be accommodated; every visit is by appointment.',
  onLocationArea: 'Amsterdam, Amstelveen and Diemen',
  url: 'https://maisoncoiffure.nl',
  brands: ['Kérastase', 'Balmain', "L'Oréal", 'Milkshake', 'Lush', 'Moroccanoil', 'O-Way'],
};

export function waLink(message: string): string {
  return `${site.whatsappBase}?text=${encodeURIComponent(message)}`;
}

export interface NavChild {
  label: string;
  href: string;
  note?: string;
}
export interface NavItem {
  label: string;
  href?: string; // direct destination (Treatments has both a link and children)
  children?: NavChild[];
}

/**
 * Menu per the 24 Nov 2026 feedback: Blog removed, For Businesses replaced by
 * Workshops, Cut & Coach directly above Workshops, Grey Hair (the retired
 * Gracefully Grey plan) removed, Cut & Coach also listed under Treatments.
 */
export const nav: NavItem[] = [
  { label: 'Home', href: '/' },
  {
    label: 'About',
    children: [
      { label: 'MC Philosophy', href: '/about/philosophy', note: 'What Maison Coiffure believes' },
      { label: 'About the Hairstylist', href: '/about/hairstylists', note: 'The person behind MC' },
    ],
  },
  {
    label: 'Treatments',
    href: '/treatments',
    children: [
      { label: 'Haircuts', href: '/treatments/haircuts' },
      { label: 'Curls', href: '/treatments/curls' },
      { label: 'Colouring', href: '/treatments/colouring' },
      { label: 'Highlights / Lowlights', href: '/treatments/highlights-lowlights' },
      { label: 'Superloop', href: '/treatments/superloop' },
      { label: 'Head Massage', href: '/treatments/head-massage' },
      { label: 'Cut & Coach', href: '/treatments/cut-coach' },
      { label: 'Salon Party', href: '/treatments/salon-party' },
    ],
  },
  { label: 'Cut & Coach', href: '/treatments/cut-coach' },
  { label: 'Workshops', href: '/workshops' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact' },
];

export const globalPriceCondition =
  'Prices and appointment times are based on the selected hair length and an average amount of hair. ' +
  'A surcharge of €12.50 may apply to exceptionally thick, very long or tangled hair, or when substantially ' +
  'more product and time are required. This will always be discussed before the treatment begins.';

/**
 * Hair-length definitions. Per the 24 Nov feedback the plain-words
 * explanations live inside the length control itself (the `label` shown as
 * the option text), not in a separate side box. `name` remains the submitted
 * value so existing requests keep their wording.
 */
export const hairLengths = [
  { name: 'Short hair', label: 'Short — above the jawline', def: 'Hair that falls above the jawline.' },
  {
    name: 'Medium-length hair',
    label: 'Medium — jawline to just above the shoulders',
    def: 'Hair from the jawline to just above the shoulders, including a bob that remains above the shoulders.',
  },
  { name: 'Long hair', label: 'Long — touches or falls below the shoulders', def: 'Hair that touches or falls below the shoulders.' },
  {
    name: 'Very long hair',
    label: 'Very long — mid-back or below (surcharge may apply)',
    def: 'Hair that reaches the mid-back or below; an additional charge may apply.',
  },
];
