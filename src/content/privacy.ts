/*
 * Copy for the /privacy page. A plain-language draft: have it checked before relying on it.
 * Fill in the [bracketed] placeholders (company name, address, email, retention period).
 */

export const PRIVACY_UPDATED = '24 December 2026';

export const PRIVACY_COMPANY = {
  name: '[Company legal name]',
  address: '[Registered address]',
  email: '[Privacy contact email]',
};

export type PrivacySection = { heading: string; paragraphs?: string[]; points?: string[] };

export const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    heading: 'Who we are',
    paragraphs: [
      `This website (www.vanceltech.com) is run by ${PRIVACY_COMPANY.name} ("Vancel", "we"), ${PRIVACY_COMPANY.address}. If you have any question about your data, write to ${PRIVACY_COMPANY.email}.`,
    ],
  },
  {
    heading: 'What we collect, and why',
    points: [
      'Your enquiry. When you send the contact form, we receive your organisation, work email, role, the topic you picked and your message. We use them only to reply and to prepare our conversation with you. The form is delivered to our inbox by Web3Forms.',
      'How the site is used, only if you accept analytics. Microsoft Clarity records how pages are used (clicks, scrolling, the pages you visit, your device and browser type and an approximate location from your IP address) so we can improve the site. Clarity hides the text you type. If you reject analytics, Clarity does not run.',
      'Technical data. Our hosting provider (Vercel) keeps short-lived server logs, such as your IP address and browser, to run and secure the site. Our web font is loaded from Google Fonts, which receives your IP address to send the font.',
    ],
  },
  {
    heading: 'Cookies',
    paragraphs: [
      'We only use cookies for analytics after you accept them. You can change your choice at any time with "Cookie settings" at the bottom of every page.',
    ],
    points: [
      'vancel_consent (necessary, 12 months): remembers your cookie choice.',
      '_clck (analytics, 1 year): Microsoft Clarity, recognises a returning visitor.',
      '_clsk (analytics, 1 day): Microsoft Clarity, links the pages of one visit.',
    ],
  },
  {
    heading: 'Our legal basis',
    points: [
      'Analytics: your consent, which you can withdraw at any time.',
      'Enquiries: taking the steps you asked for, and our legitimate interest in answering business enquiries.',
      'Hosting logs: our legitimate interest in running a secure website.',
    ],
  },
  {
    heading: 'Who we share it with',
    paragraphs: [
      'We never sell your data. We use a small number of service providers who process it on our behalf: Microsoft (Clarity), Web3Forms (contact form), Vercel (hosting) and Google (Tag Manager and fonts). Some of them may process data outside your country, under their standard data protection terms.',
    ],
  },
  {
    heading: 'How long we keep it',
    points: [
      'Enquiries: for [retention period, e.g. 24 months] after our last contact, unless we start working together.',
      'Clarity: recordings for up to 30 days and summary statistics for up to 13 months.',
      'Your cookie choice: 12 months, then we ask again.',
    ],
  },
  {
    heading: 'Your rights',
    paragraphs: [
      `You can ask to see, correct or delete the data we hold about you, object to how we use it, or withdraw your consent. Write to ${PRIVACY_COMPANY.email}. You also have the right to complain to your local data protection authority.`,
    ],
  },
  {
    heading: 'Changes',
    paragraphs: ['If we change how we use data, we will update this page and the date below.'],
  },
];
