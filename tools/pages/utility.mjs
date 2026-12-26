import { site, cta } from '../site.config.mjs';
import { ctaButton } from '../lib/components.mjs';

const notFound = {
  path: '/404', file: '404.html', noindex: true, noSticky: true, og: 'home',
  title: 'Page Not Found | CRM Flow Lab',
  description: 'That page isn’t here. Find the free Lead-Leak Audit, the demo and our guides for HVAC and plumbing companies.',
  h1: 'Nobody picked up at this address',
  body: `<section class="page-head page-head--tall">
    <div class="wrap">
      <h1>Nobody picked up at this address</h1>
      <p class="lead">The page you’re looking for was moved or never existed. Here’s where to go instead.</p>
      <ul class="jump">
        <li><a href="/">Home</a></li>
        <li><a href="/how-it-works">How it works and demo</a></li>
        <li><a href="/services">Services</a></li>
        <li><a href="/resources/">Resources</a></li>
        <li><a href="/contact">Contact</a></li>
      </ul>
      ${ctaButton('404')}
    </div>
  </section>`,
};

const thankYou = {
  path: '/thank-you', file: 'thank-you.html', noindex: true, noSticky: true, og: 'home',
  title: 'Thank You | CRM Flow Lab',
  description: 'Your request reached CRM Flow Lab.',
  h1: 'We’ve got it',
  body: `<section class="page-head page-head--tall">
    <div class="wrap">
      <h1>We’ve got it</h1>
      <p class="lead">A person will reply ${site.responseTime}. If you asked for an audit, nothing gets tested until we’ve agreed on it with you.</p>
      <p><a class="btn btn--primary" href="/how-it-works">See how it works</a></p>
      <p>Sent a message but haven’t asked for the audit? <a href="${cta.href}">It’s free, and it starts here</a>.</p>
    </div>
  </section>`,
};

export default () => [notFound, thankYou];
