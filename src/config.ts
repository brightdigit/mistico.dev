// The one place for links, pricing and brand strings. Pages and components read these.

export const APP_NAME = 'Mistico';
export const WEBSITE_URL = 'https://mistico.dev';
export const COMPANY_NAME = 'BrightDigit';
export const COMPANY_WEBSITE_URL = 'https://brightdigit.com';

// Dummy until the public TestFlight link exists (mistico.dev#5).
export const TESTFLIGHT_URL = 'https://testflight.apple.com/join/MISTICO0';
// Empty until the app is live on the Mac App Store.
export const APP_STORE_URL = '';
// Numeric App Store ID (from App Store Connect). Adds the apple-itunes-app Smart App Banner meta when set.
export const APP_STORE_ID = '';

// Every primary call to action points here. Switch to 'appstore' at launch.
export const PRIMARY_CTA: 'testflight' | 'appstore' = 'testflight';

if (PRIMARY_CTA === 'appstore' && APP_STORE_URL.trim() === '') {
  throw new Error('APP_STORE_URL is required when PRIMARY_CTA is "appstore"');
}

// The dismissible "now on the Mac App Store" banner shows on every page once the CTA is the App Store.
export const SHOW_LAUNCH_BANNER = PRIMARY_CTA === 'appstore';

export const CTA = PRIMARY_CTA === 'appstore'
  ? { url: APP_STORE_URL, label: 'Download on the Mac App Store', short: 'Download' }
  : { url: TESTFLIGHT_URL, label: 'Join the TestFlight beta', short: 'Join the beta' };

// Pro pricing isn't final (one-time vs subscription: brightdigit/Mistico#172), so the site says
// "coming soon" for now. Set the real price and model before 1.0: checklist in mistico.dev#18.
export const PRICING = {
  pro: 'Coming soon', // shown as the Pro card's price
  summary: 'Pro pricing is coming soon, with a free trial',
} as const;
export const PRICE_LINE = 'Free to download · Pro pricing coming soon';

// Plausible Analytics (cookieless). Set to '' to turn analytics off.
export const PLAUSIBLE_DOMAIN = 'mistico.dev';

// Support, privacy, terms and press pages use this. Set up the mailbox or forwarding (mistico.dev#7).
export const SUPPORT_EMAIL = 'support@mistico.dev';
// Shown as "Last updated" on the privacy policy and terms.
export const LEGAL_UPDATED = '2026-12-07';
