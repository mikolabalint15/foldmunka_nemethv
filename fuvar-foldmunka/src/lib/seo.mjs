// Keresőoptimalizálás: a vállalkozás adatai „a Google nyelvén” (schema.org JSON-LD).
import { site, allTowns } from '../../site.config.mjs';
import { services, serviceUrl } from '../data/services.mjs';

/** JSON-LD blokk. A „<” jelet kódoljuk, hogy a szöveg ne tudja lezárni a script elemet. */
export const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

const businessId = (base) => `${base}/#vallalkozas`;

export function businessLd(base) {
  const L = site.legal;
  const address = {
    '@type': 'PostalAddress',
    addressLocality: site.city,
    addressRegion: 'Veszprém vármegye',
    addressCountry: 'HU',
  };
  if (L.street) address.streetAddress = L.street;
  if (L.postalCode) address.postalCode = L.postalCode;

  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': businessId(base),
    name: site.name,
    description: 'Gépi földmunka, bontás, fuvarozás, daruzás és rakodás saját gépparkkal, tapolcai székhellyel Veszprém, Zala és Somogy megyében.',
    url: `${base}/`,
    telephone: site.phone.href,
    email: site.email,
    image: [`${base}/assets/img/og-kep.jpg`, `${base}/kepek/munkak/darus-rakodas-a-helyszinen.webp`],
    logo: `${base}/assets/img/logo-512.png`,
    address,
    areaServed: [
      ...site.counties.map((c) => ({ '@type': 'AdministrativeArea', name: c.name })),
      ...allTowns.map((t) => ({ '@type': 'City', name: t })),
    ],
    foundingDate: String(site.foundingYear),
    sameAs: [site.facebook],
    knowsLanguage: 'hu',
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Szolgáltatások',
      itemListElement: services.map((s) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: s.name, url: `${base}${serviceUrl(s)}` },
      })),
    },
  };
}

export function websiteLd(base) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${base}/#weboldal`,
    url: `${base}/`,
    name: `${site.name} – ${site.tagline}`,
    inLanguage: 'hu-HU',
    publisher: { '@id': businessId(base) },
  };
}

export function serviceLd(base, s) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${base}${serviceUrl(s)}#szolgaltatas`,
    name: s.name,
    serviceType: s.name,
    description: s.description,
    url: `${base}${serviceUrl(s)}`,
    provider: { '@id': businessId(base) },
    areaServed: [
      ...site.counties.map((c) => ({ '@type': 'AdministrativeArea', name: c.name })),
      ...allTowns.map((t) => ({ '@type': 'City', name: t })),
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: s.offerTitle,
      itemListElement: s.offers.map((o) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: o.name, description: o.text },
      })),
    },
  };
}

export function breadcrumbLd(base, items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: `${base}${it.path}`,
    })),
  };
}

export function faqLd(faq) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}
