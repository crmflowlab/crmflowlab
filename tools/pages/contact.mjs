import { site, cta } from '../site.config.mjs';
import { crumbs, contactForm, bookingSection } from '../lib/components.mjs';

const trail = [['/contact', 'Contact']];
const row = (dt, dd) => `<div><dt>${dt}</dt><dd>${dd}</dd></div>`;

export default () => ({
  path: '/contact', file: 'contact.html', og: 'contact', schemaType: 'ContactPage',
  title: 'Contact CRM Flow Lab | HVAC & Plumbing Automation',
  description: 'Contact CRM Flow Lab about automating your HVAC or plumbing business. Send a message, email or call. We reply within one business day.',
  h1: 'Talk to a person',
  bodyClass: 'page-contact',
  trail,
  body: `<section class="page-head page-head--form">
    <div class="wrap form-grid">
      <div>
        ${crumbs(trail)}
        <h1>Talk to a person</h1>
        <p class="lead">Have a question about automating your business, or how setup would work with your phones and schedule? Send it over. A person reads and answers every message.</p>
        <dl class="contact-list">
          ${row('Email', `<a href="mailto:${site.email}">${site.email}</a>`)}
          ${site.phone ? row('Phone', `<a href="tel:${site.phone.e164}">${site.phone.display}</a>`) : ''}
          ${site.whatsapp ? row('WhatsApp', `<a href="https://wa.me/${site.whatsapp.replace(/\D/g, '')}" rel="noopener">${site.whatsapp}</a>`) : ''}
          ${site.bookingUrl ? row('Book a call', '<a href="#book">Pick a time on the calendar</a>') : ''}
          ${row('When you’ll hear back', `We reply ${site.responseTime}, Monday to Friday, US time.`)}
          ${row('Mailing address', `${site.address.street}<br />${site.address.city}, ${site.address.region} ${site.address.postalCode}`)}
        </dl>
        <p class="note">Homeowner with an emergency? We’re not a repair company. If you smell gas or a carbon monoxide alarm is sounding, go outside and call 911.</p>
        <p>Want to know where jobs slip through? The <a href="${cta.href}">free 30-minute Lead-Leak Audit</a> is the better place to start.</p>
      </div>
      <div class="form-card" id="form">
        ${contactForm()}
      </div>
    </div>
  </section>
  ${bookingSection({ heading: 'Book a call', body: 'Pick a time that suits you. It’s a free 30-minute video call, and the times you see are in your own time zone.' })}`,
});
