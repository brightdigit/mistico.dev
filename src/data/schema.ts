// schema.org helpers shared by pages.
import { APP_NAME, WEBSITE_URL, COMPANY_NAME, COMPANY_WEBSITE_URL, PRICING, CTA } from '../config';

const price = (s: string) => s.replace(/[^0-9.]/g, '');

export const softwareApplication = (description: string) => ({
  '@type': 'SoftwareApplication',
  name: APP_NAME,
  description,
  url: WEBSITE_URL,
  image: `${WEBSITE_URL}/assets/icon-512.png`,
  screenshot: `${WEBSITE_URL}/assets/screenshots/web/02-main-light.jpg`,
  applicationCategory: 'DeveloperApplication',
  operatingSystem: 'macOS',
  downloadUrl: CTA.url,
  author: { '@type': 'Organization', name: COMPANY_NAME, url: COMPANY_WEBSITE_URL },
  offers: [
    { '@type': 'Offer', name: 'Free', price: '0', priceCurrency: 'USD' },
    { '@type': 'Offer', name: `${APP_NAME} Pro`, description: `One-time purchase with a ${PRICING.trial}`, price: price(PRICING.pro), priceCurrency: 'USD' },
  ],
});

export const faqPage = (items: [string, string][]) => ({
  '@type': 'FAQPage',
  mainEntity: items.map(([q, a]) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});
