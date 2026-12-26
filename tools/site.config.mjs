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
  tagline: 'Missed-call recovery and AI follow-up for HVAC and plumbing companies.',
  description:
    'CRM Flow Lab helps HVAC and plumbing companies in the United States recover missed calls and book more jobs with AI follow-up.',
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
    facebook: TODO,
  },
  bookingUrl: TODO,

  // Shown next to every form. Owner to confirm it is a promise they can keep.
  responseTime: 'within one business day',

  // Set to true only after the owner (and ideally a lawyer) has reviewed both legal pages.
  legalReviewed: false,

  analyticsId: 'G-HMBVV8P91J',
  themeColor: '#0A1B30',
  published: '2026-12-27',
  updated: '2026-12-27',
};

export const video = {
  // Drop the finished file at this path and run `npm run build`.
  // Duration, dimensions and orientation are read from the file itself.
  file: 'videos/crm-flow-lab-demo.mp4',
  captions: 'captions/crm-flow-lab-demo.en.vtt',
  posterWide: 'images/video/missed-call-recovery-demo-poster.jpg',
  posterTall: 'images/video/missed-call-recovery-demo-poster-vertical.jpg',
  title: 'Missed call to booked job: CRM Flow Lab demo',
  description:
    'A demonstration of missed-call recovery for HVAC and plumbing companies: a homeowner calls, nobody answers, and a text goes out within seconds to sort emergency from routine and book the job. Sample scenario, not a client result.',
  uploadDate: TODO, // ISO date the video goes live, for example 2027-01-05
  // One entry per spoken line. Caption timing is spread across the real video length.
  transcript: [
    'Your crew is on a job. A homeowner calls. Nobody answers.',
    'What happens next?',
    "Most people don't wait for voicemail. They call the next company.",
    'Now watch this.',
    'The call is missed, and within seconds, they get a text:',
    'Sorry we missed your call. Is this an emergency, or can we book you in?',
    'They reply.',
    'The system asks the right questions, offers a time, and confirms the job.',
    "That's the difference between a missed call and a booked job.",
    'Want to know where your company is losing calls?',
    'Message CRM Flow Lab for a free lead-leak audit.',
  ],
};

export const cta = { label: 'Get My Free Lead-Leak Audit', href: '/free-lead-leak-audit' };

export const nav = [
  ['/how-it-works', 'How it works'],
  ['/services', 'Services'],
  ['/resources/', 'Resources'],
  ['/about', 'About'],
  ['/contact', 'Contact'],
];
