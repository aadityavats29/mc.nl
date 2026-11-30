/**
 * Treatment explorer rows: the treatment submenu destinations.
 * Summaries and previews use current MC material; prices referenced in
 * previews come from the shared catalogue in services.ts.
 *
 * 24 Nov 2026 feedback: Grey Hair (the retired Gracefully Grey plan) is
 * removed; Cut & Coach is added and also lives in the main menu.
 */
import {
  haircuts,
  curlyHaircuts,
  foilHighlights,
  capHighlights,
  superloop,
  headMassage,
  coaching,
} from './services';

export interface ExplorerRow {
  label: string;
  href: string;
  summary: string;
  preview: string;
}

const adultCut = haircuts.options[0].amount;
const curlyCut = curlyHaircuts.options[0].amount;
const foilFrom = foilHighlights.options[0].amount;
const capFrom = capHighlights.options[0].amount;
const superloopFrom = superloop.options[0].amount;
const massage = headMassage.options[0];
const massageExt = headMassage.options[1];
const cutCoach = coaching.options[0];

export const explorerRows: ExplorerRow[] = [
  {
    label: 'Haircuts',
    href: '/treatments/haircuts',
    summary: 'Every haircut includes a personal consultation, hair wash, haircut and quick blow-dry.',
    preview: `Adult haircuts are €${adultCut} at every length; teen haircuts €30. A Signature Blow-Dry is available for a polished finish.`,
  },
  {
    label: 'Curls',
    href: '/treatments/curls',
    summary: 'Curly hair is cut dry, so its natural movement and individual curl pattern stay visible.',
    preview: `A curly haircut is €${curlyCut} and includes a curl consultation, dry haircut, wash, curl care and styling.`,
  },
  {
    label: 'Colouring',
    href: '/treatments/colouring',
    summary: 'Permanent colour, semi-permanent colour and toner, agreed together in a personal consultation.',
    preview: 'First colour, toner or highlight visits start with a free 15-minute consultation; returning colour clients book directly.',
  },
  {
    label: 'Highlights / Lowlights',
    href: '/treatments/highlights-lowlights',
    summary: 'Foil and cap highlights with a finishing toner included in every price and appointment.',
    preview: `Foil highlights from €${foilFrom}; cap highlights from €${capFrom}. The finishing toner is always included.`,
  },
  {
    label: 'Superloop',
    href: '/treatments/superloop',
    summary: 'A volumising treatment that makes hair appear fuller, with a result lasting about six weeks.',
    preview: `From €${superloopFrom}. Especially suitable when the hair on top is no longer than 15 cm.`,
  },
  {
    label: 'Head Massage',
    href: '/treatments/head-massage',
    summary: 'An Indian head massage for the scalp, temples, neck and upper shoulders.',
    preview: `€${massage.amount} for ${massage.duration} or €${massageExt.amount} for ${massageExt.duration} of deep, unhurried calm.`,
  },
  {
    label: 'Cut & Coach',
    href: '/treatments/cut-coach',
    summary: 'A real coaching session, in a place you might not expect: woven through your hair appointment.',
    preview: `Cut & Coach €${cutCoach.amount} within your treatment; a separate coaching session €85 per hour; the first introduction is free.`,
  },
  {
    label: 'Salon Party',
    href: '/treatments/salon-party',
    summary: 'A relaxed salon experience together, at your home or at Maison Coiffure.',
    preview: 'Haircuts, styling, treatments and head massages for your group. Both locations work by quote enquiry.',
  },
];
