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
  whole: {
    file: 'videos/crm-flow-lab-whole-business-automation.mp4',
    captions: null, // captions are part of the picture, so a second track would put two lines on screen
    loop: true, // plays muted in a loop, with its controls below the picture so they never cover the captions
    posterWide: 'images/video/whole-business-automation-cover.jpg',
    posterTall: 'images/video/whole-business-automation-cover.jpg',
    label: 'The whole system',
    title: 'CRM Flow Lab — we automate your whole HVAC & plumbing business',
    description:
      'How CRM Flow Lab automates an HVAC or plumbing business in ten connected steps: capturing inquiries, instant replies, urgency checks, booking and reminders, missed-call recovery, estimate follow-up, job updates, review requests, seasonal reminders and one CRM pipeline. Sample customers and data, not client results.',
    note: null, // the owner asked for no line under this film; the film labels its own samples
    uploadDate: '2026-12-30',
  },
  demo: {
    file: 'videos/crm-flow-lab-demo.mp4',
    captions: 'captions/crm-flow-lab-demo.en.vtt',
    posterWide: 'images/video/missed-call-recovery-demo-poster.jpg',
    posterTall: 'images/video/missed-call-recovery-demo-poster-vertical.jpg',
    label: 'Step 5 of 10: missed-call recovery',
    title: 'Missed-call recovery, one step of the CRM Flow Lab system',
    description:
      'A demonstration of missed-call recovery, one of ten steps in the CRM Flow Lab system for HVAC and plumbing companies: a homeowner calls, nobody answers, and a text goes out within seconds to sort emergency from routine and book the job. Sample scenario, not a client result.',
    note: 'Demonstration with a sample company and a sample caller. It is not a client result.',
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
