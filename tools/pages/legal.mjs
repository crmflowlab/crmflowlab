import { site } from '../site.config.mjs';
import { crumbs, ctaButton } from '../lib/components.mjs';
import { longDate } from '../lib/html.mjs';

const mail = `<a href="mailto:${site.email}">${site.email}</a>`;
const smsNote = 'We do not share or sell mobile information. No mobile information will be shared with third parties or affiliates for marketing or promotional purposes. Text messaging opt-in data and consent will not be shared with any third parties, except service providers that help us deliver messages.';

const shell = (page, inner) => ({
  ...page,
  trail: [[page.path, page.h1]],
  body: `<section class="page-head">
    <div class="wrap">
      ${crumbs([[page.path, page.h1]])}
      <h1>${page.h1}</h1>
      <p class="byline">Effective and last updated <time datetime="${page.updated}">${longDate(page.updated)}</time></p>
    </div>
  </section>
  <section class="section section--flush"><div class="wrap"><div class="prose">${inner}
    <p>${ctaButton('legal')}</p></div></div></section>`,
});

const privacy = shell({
  path: '/privacy-policy', file: 'privacy-policy.html', og: 'home',
  updated: '2026-12-27',
  title: 'Privacy Policy | CRM Flow Lab',
  description: 'What CRM Flow Lab collects through this website, why, who helps us process it, and how to have your information corrected or deleted.',
  h1: 'Privacy policy',
}, `
    <p>This policy explains what CRM Flow Lab (“we”, “us”) collects when you use www.crmflowlab.com, what we do with it, and the choices you have.</p>
    <h2>Who we are</h2>
    <p>CRM Flow Lab is operated by ${site.founder.name} as a sole proprietorship based in Lahore, Punjab, Pakistan. Our US mailing address is ${site.address.street}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}. You can reach us at ${mail}.</p>
    <h2>What you give us</h2>
    <p><strong>Audit request form:</strong> your name, company, phone, email and trade, plus your website, approximate monthly call volume and biggest problem if you choose to add them.</p>
    <p><strong>Contact form:</strong> your name, email and message, plus your company and phone number if you add them.</p>
    <p>With either form we also record when it was sent and which page it came from.</p>
    <p><strong>Text consent:</strong> if you tick the box, we record that you agreed, when, and on which page.</p>
    <p><strong>During an audit:</strong> anything you choose to share, such as a call log showing numbers and times. Please don’t send recordings, payment details or health information.</p>
    <h2>What is collected automatically</h2>
    <p>We use Google Analytics to understand how the site is used. It sets cookies and collects information such as pages visited, approximate location, browser and device type. We also count actions such as clicking a button, a video playing or sending a form. We don’t send your name, email, phone number or message to Google Analytics.</p>
    <p>Our hosting provider, Cloudflare, processes technical data such as IP addresses to deliver the site and protect it from abuse.</p>
    <p><strong>Booking a call:</strong> our calendar is provided by Cal.com. It loads when you scroll towards it, and it may set cookies it needs to work. What you enter there goes to Cal.com and to us, and is used to hold the call. Calls take place on Google Meet.</p>
    <p>This site doesn’t use advertising cookies or live chat tools.</p>
    <h2>How we use it</h2>
    <ul>
      <li>To reply to you and carry out the audit you asked for</li>
      <li>To provide services you buy from us</li>
      <li>To text you, only if you agreed to it</li>
      <li>To understand and improve the website</li>
      <li>To meet legal, tax and accounting duties</li>
    </ul>
    <h2>Text messages</h2>
    <p>If you agree to receive texts, we may message you about your request, the audit and any services you buy. Message frequency varies. Message and data rates may apply. Reply STOP to opt out or HELP for help. Consent isn’t a condition of buying anything.</p>
    <p>${smsNote}</p>
    <h2>Who helps us process it</h2>
    <p>We don’t sell or rent your information. We share it only with companies that help us run the site and our business: website hosting (Cloudflare), call booking (Cal.com), and Google, which provides our analytics and the email and spreadsheet where form requests arrive. If you become a client, we may also use other software to run your system and keep records. Each of them handles it under its own terms and privacy policy. We may also disclose information if the law requires it.</p>
    <h2>Information we handle for clients</h2>
    <p>When we run a system for an HVAC or plumbing company, we process its customers’ details on that company’s behalf and under its instructions. If you’re a customer of one of our clients, contact that company first about your information.</p>
    <h2>Cookies</h2>
    <p>Google Analytics sets cookies whose names start with “_ga”. You can block or delete them in your browser, and the site will still work. Google also offers a <a href="https://tools.google.com/dlpage/gaoptout" rel="noopener">browser add-on to opt out</a>.</p>
    <p>Google explains <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">how it uses information from sites that use its services</a>, which can include activity over time and across other sites.</p>
    <p>Some browsers can send a “Do Not Track” signal. This site doesn’t respond to it. The choices above work in any browser.</p>
    <h2>How long we keep it</h2>
    <p>We keep requests and messages for as long as we need them to deal with you, or as long as the law requires. You can ask us to delete them sooner.</p>
    <h2>Security and transfers</h2>
    <p>We use reasonable measures to protect your information, but no online service is completely secure. We’re based in Pakistan and our providers may store data in the United States or other countries.</p>
    <h2>Your choices</h2>
    <p>Depending on where you live, you may have the right to see, correct, delete or limit the use of your information. Email ${mail} and we’ll reply within a reasonable time. We don’t charge for this.</p>
    <h2>Children</h2>
    <p>This site is for business owners and isn’t directed at anyone under 18.</p>
    <h2>Changes</h2>
    <p>If we change this policy, we’ll post the new version here and update the date at the top of the page.</p>`);

const terms = shell({
  path: '/terms', file: 'terms.html', og: 'home',
  updated: '2026-12-30',
  title: 'Terms and Conditions | CRM Flow Lab',
  description: 'The terms for using the CRM Flow Lab website, the free Lead-Leak Audit and our automation services for HVAC and plumbing companies.',
  h1: 'Terms and conditions',
}, `
    <p>These terms apply to www.crmflowlab.com, the free Lead-Leak Audit and services provided by CRM Flow Lab (“we”, “us”). By using them, you agree to these terms.</p>
    <h2>About us</h2>
    <p>CRM Flow Lab is operated by ${site.founder.name} as a sole proprietorship based in Lahore, Punjab, Pakistan. Our US mailing address is ${site.address.street}, ${site.address.city}, ${site.address.region} ${site.address.postalCode}. Contact: ${mail}.</p>
    <h2>Emergencies</h2>
    <p>Our services are not an emergency service. They don’t contact 911, a fire department or a gas utility. They help identify possible emergencies and alert people you have named. You are responsible for keeping an on-call person and a backup available, for keeping their contact details current, and for how your company responds.</p>
    <p>Messages and calls depend on phone networks and other providers and can be delayed or fail. Don’t rely on our services as your only way of receiving emergency calls.</p>
    <h2>The free Lead-Leak Audit</h2>
    <p>The audit is a free 30-minute video call and carries no obligation to buy. It’s based on the information you share and checks we agree on together. It’s an opinion on how you handle inquiries, estimates and bookings, not a guarantee of results.</p>
    <h2>Services</h2>
    <p>We set up and maintain automation for HVAC and plumbing companies: replies to inquiries, urgency checks, booking and appointment reminders, missed-call recovery, estimate follow-up, job updates, review requests, messages to past customers and the CRM pipeline that goes with them. What each plan includes is listed with <a href="/services#pricing">our prices</a>. The scope, price and timeline are set out in a written proposal or agreement. If that agreement conflicts with these terms, the agreement wins.</p>
    <h2>Automated and AI replies</h2>
    <p>Some messages our systems send are automated, and some are written by AI. They can be wrong or miss something. We agree the rules and wording with you, and your team can see each conversation and step in.</p>
    <h2>Your responsibilities</h2>
    <ul>
      <li>Give us accurate information and the access we need to do the work.</li>
      <li>Keep your own accounts, such as phone lines and software, active and paid for.</li>
      <li>Follow the laws that apply to your calls, texts and emails, such as the TCPA and CAN-SPAM, and carrier rules such as A2P 10DLC registration.</li>
      <li>Only ask us to message people who contacted you or agreed to hear from you.</li>
      <li>Review and approve message wording, including safety messages, before it’s used.</li>
    </ul>
    <h2>Payment</h2>
    <p>Prices on this site are for the plans as described there. Your final fees and payment terms are set out in your proposal. If we can’t get missed-call text-back working on your phone line, we refund the full setup fee. Monthly services renew each month until cancelled with 30 days’ written notice. Outside costs, such as phone lines, text messages and registration fees, are your responsibility unless we agree otherwise in writing.</p>
    <h2>Ownership</h2>
    <p>Your data is always yours. Once paid for, the message wording and workflows we create specifically for you belong to you. We keep our general methods and templates and may reuse them without your confidential information.</p>
    <h2>Results</h2>
    <p>We don’t guarantee any number of leads, bookings, sales or reviews. Demonstrations on this site use sample companies and callers.</p>
    <h2>Other companies’ services</h2>
    <p>Our work relies on phone carriers, software providers and platforms we don’t control. We aren’t responsible for their outages, price changes, policy changes or message filtering.</p>
    <h2>Text messages from us</h2>
    <p>If you agree to receive texts from CRM Flow Lab, message frequency varies and message and data rates may apply. Reply STOP to opt out or HELP for help, or email ${mail}. Carriers aren’t liable for delayed or undelivered messages. See the <a href="/privacy-policy">privacy policy</a>.</p>
    <h2>Limits on liability</h2>
    <p>To the extent the law allows, we aren’t liable for indirect losses such as lost profits, data or business. Our total liability for a claim about our services is limited to what you paid us for those services in the three months before the claim.</p>
    <h2>Ending a service</h2>
    <p>Either of us may end a monthly service with 30 days’ written notice. We may suspend a service straight away if invoices stay unpaid or if it’s used for spam or anything unlawful.</p>
    <h2>Using this website</h2>
    <p>Guides on this site are general information, not legal, safety or engineering advice. Please don’t copy the site’s content or try to disrupt it.</p>
    <h2>Governing law</h2>
    <p>These terms are governed by the laws of Pakistan, and disputes will be handled by the courts of Lahore, Punjab, unless the law where you live gives you rights that can’t be excluded.</p>
    <h2>Changes</h2>
    <p>If we change these terms, we’ll update the date at the top of the page.</p>`);

export default () => [privacy, terms];
