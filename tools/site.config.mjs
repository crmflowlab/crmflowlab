/**
 * Every owner-supplied fact about the business lives here.
 *
 *   TODO  -> renders a clearly marked placeholder and fails `npm run launch-check`
 *   null  -> renders nothing (use this for "do not show")
 */
export const TODO = '__TODO__';

export const site = {
  url: 'https://www.crmflowlab.com',
  name: 'CRM Flow Lab',
  tagline: 'Business automation for HVAC and plumbing companies, from the first inquiry to the repeat job.',
  description:
    'CRM Flow Lab automates the whole business of HVAC and plumbing companies in the United States: capturing inquiries, instant replies, urgency checks, booking and reminders, missed-call recovery, estimate follow-up, job updates, review requests, seasonal reminders and one CRM pipeline.',
  areaServed: 'United States',

  founder: { name: 'Usman Ali', role: 'Founder', photo: '/images/usman-ali.webp' },

  // Carried over from the previous live site. Owner to confirm before launch.
  email: 'info@crmflowlab.com',
  phone: { display: '(445) 447-7874', e164: '+14454477874', schema: '+1-445-447-7874' },
  whatsapp: null,
  address: {
    street: '30 S 15th St, Ste 1550',
    city: 'Philadelphia',
    region: 'PA',
    postalCode: '19102',
    country: 'US',
  },
  social: {
    linkedin: 'https://www.linkedin.com/in/usman-ali-b810b6411/',
    instagram: 'https://www.instagram.com/crmflowlab/',
    facebook: null, // add the page URL to show it in the footer
  },
  bookingUrl: 'https://cal.com/crmflowlab/30mins', // any cal.com event link

  // Shown next to every form. Owner to confirm it is a promise they can keep.
  responseTime: 'within one business day',

  // The owner asked for the "Draft for review" notice to come off on 27 December 2026.
  // No lawyer has reviewed the privacy policy or the terms, so never say on the site that one has.

  analyticsId: 'G-HMBVV8P91J',
  themeColor: '#0A1B30',
  published: '2026-12-27',
  updated: '2026-12-30',
};

/**
 * Site videos. To replace one, save the new MP4 over `file` and run `npm run build`.
 * Duration, dimensions and orientation are read from the file itself. Exact caption times come
 * from video/timings.json while the file is the one we made, and are estimated for any other file.
 */
export const videos = {
  demo: {
    file: 'videos/crm-flow-lab-demo.mp4',
    captions: 'captions/crm-flow-lab-demo.en.vtt',
    posterWide: 'images/video/missed-call-recovery-demo-poster.jpg',
    posterTall: 'images/video/missed-call-recovery-demo-poster-vertical.jpg',
    label: 'Step 5 up close: one missed call',
    title: 'Missed-call recovery, one step of the CRM Flow Lab system',
    description:
      'A demonstration of missed-call recovery, one of ten steps in the CRM Flow Lab system for HVAC and plumbing companies: a homeowner calls, nobody answers, and a text goes out within seconds to sort emergency from routine and book the job. Sample scenario, not a client result.',
    note: 'Demonstration with a sample company and a sample caller. It is not a client result.',
    uploadDate: '2026-12-27',
  },
  system: {
    file: 'videos/crm-flow-lab-full-system.mp4',
    captions: null, // his file already shows captions in the picture, so a second track would put two lines on screen
    posterWide: 'images/video/full-system-cover.jpg',
    posterTall: 'images/video/full-system-cover.jpg',
    label: 'The system in about a minute',
    title: 'The CRM Flow Lab system in about a minute',
    description:
      'The main steps of the CRM Flow Lab automation system for HVAC and plumbing companies: capture every call, text, website inquiry and message, reply within seconds, send emergencies to a person, book routine jobs, follow up on estimates, bring back past customers with consent, ask for reviews and track everyone in one pipeline. Sample data, not client results.',
    note: 'Demonstration with sample companies, callers and data. Not client results.',
    uploadDate: '2026-12-27',
  },
  services: {
    file: 'videos/crm-flow-lab-services.mp4',
    captions: 'captions/crm-flow-lab-services.en.vtt',
    posterWide: 'images/video/crm-flow-lab-services-poster.jpg',
    posterTall: 'images/video/crm-flow-lab-services-poster.jpg',
    label: 'Four of the steps, in short',
    title: 'Four places jobs slip away, and how CRM Flow Lab closes each one',
    description:
      'A short overview of four steps in the CRM Flow Lab system for HVAC and plumbing companies: missed-call recovery, instant replies, estimate follow-up and review requests. Sample messages, not client results.',
    note: 'Sample messages, names and numbers. Not client results.',
    uploadDate: '2026-12-27',
  },
};

export const cta = { label: 'Get My Free Lead-Leak Audit', href: '/free-lead-leak-audit' };

export const nav = [
  ['/how-it-works', 'How it works'],
  ['/services', 'Services'],
  ['/services#pricing', 'Pricing'],
  ['/resources/', 'Resources'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
];
