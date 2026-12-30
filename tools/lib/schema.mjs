import { site, TODO } from '../site.config.mjs';
import { text } from './html.mjs';

const org = `${site.url}/#organization`;
const real = (v) => v && v !== TODO;

export const organization = () => ({
  '@type': 'Organization',
  '@id': org,
  name: site.name,
  url: `${site.url}/`,
  logo: { '@type': 'ImageObject', url: `${site.url}/images/icon-512.png`, width: 512, height: 512 },
  image: `${site.url}/images/og/home.jpg`,
  description: site.description,
  founder: { '@id': `${site.url}/about#founder` },
  email: site.email,
  telephone: site.phone.schema,
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    addressLocality: site.address.city,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country,
  },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'sales',
    email: site.email,
    telephone: site.phone.schema,
    areaServed: 'US',
    availableLanguage: 'English',
  },
  areaServed: { '@type': 'Country', name: site.areaServed },
  audience: { '@type': 'BusinessAudience', audienceType: 'HVAC and plumbing companies' },
  knowsAbout: ['HVAC and plumbing business automation', 'Appointment booking and reminders', 'Missed-call text-back', 'Estimate follow-up', 'Job status updates', 'Review requests', 'Seasonal service reminders', 'CRM pipeline management', 'After-hours call handling', 'HVAC companies', 'Plumbing companies'],
  sameAs: Object.values(site.social).filter(real),
});

export const person = () => ({
  '@type': 'Person',
  '@id': `${site.url}/about#founder`,
  name: site.founder.name,
  jobTitle: site.founder.role,
  url: `${site.url}/about`,
  image: `${site.url}${site.founder.photo}`,
  worksFor: { '@id': org },
  sameAs: [site.social.linkedin].filter(real),
});

export const website = () => ({
  '@type': 'WebSite',
  '@id': `${site.url}/#website`,
  url: `${site.url}/`,
  name: site.name,
  description: site.description,
  inLanguage: 'en-US',
  publisher: { '@id': org },
});

export const webPage = (page) => ({
  '@type': page.schemaType ?? 'WebPage',
  '@id': `${site.url}${page.path}#webpage`,
  url: `${site.url}${page.path}`,
  name: page.title,
  description: page.description,
  inLanguage: 'en-US',
  isPartOf: { '@id': `${site.url}/#website` },
  about: { '@id': org },
  dateModified: page.updated ?? site.updated,
});

export const breadcrumbs = (trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['/', 'Home'], ...trail].map(([path, name], i) => ({
    '@type': 'ListItem', position: i + 1, name, item: `${site.url}${path}`,
  })),
});

export const faqPage = (items, path) => ({
  '@type': 'FAQPage',
  '@id': `${site.url}${path}#faq`,
  mainEntity: items.map(([q, a]) => ({
    '@type': 'Question', name: text(q), acceptedAnswer: { '@type': 'Answer', text: text(a) },
  })),
});

export const service = ({ id, name, description }) => ({
  '@type': 'Service',
  '@id': `${site.url}/services#${id}`,
  name,
  serviceType: name,
  description,
  url: `${site.url}/services#${id}`,
  provider: { '@id': org },
  areaServed: { '@type': 'Country', name: site.areaServed },
  audience: { '@type': 'BusinessAudience', audienceType: 'HVAC and plumbing companies' },
});

export const article = (page) => ({
  '@type': 'Article',
  '@id': `${site.url}${page.path}#article`,
  headline: page.h1,
  description: page.description,
  image: [`${site.url}/images/og/${page.og}.jpg`],
  datePublished: page.published ?? site.published,
  dateModified: page.updated ?? site.updated,
  author: { '@id': `${site.url}/about#founder` },
  publisher: { '@id': org },
  mainEntityOfPage: { '@id': `${site.url}${page.path}#webpage` },
  citation: (page.sources ?? []).map((s) => s.url),
  inLanguage: 'en-US',
});
