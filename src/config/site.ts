/**
 * Everything about the shop that the website shows. Change it here: no other file needs editing.
 * The stock itself is not here: it comes live from the POS (src/lib/api.ts).
 */
export const site = {
  name: 'Nova Mobiles',
  tagline: 'The iPhone best seller.',
  /** what the shop sells: shown in the header and footer */
  speciality: 'iPhone best seller',

  /**
   * WhatsApp number in international form, digits only (e.g. 923001234567 for 0300-1234567).
   * Every "Buy on WhatsApp" and contact button opens a chat with it.
   */
  whatsappNumber: '923111183331',

  phone: '+92 311 1183331',
  /** the shop's email: shown in the footer and on the Contact page */
  email: 'novaphones.pk@gmail.com',
  address: 'Shop No. 9, First Floor, Haroon Mall, Circular Road, Trust Colony, Bahawalpur 63100',
  /** what Google Maps searches for on the contact page (the address, or the shop's name on Maps) */
  mapQuery: 'Haroon Mall, Circular Rd, Trust Colony, Bahawalpur, 63100',
  hours: [
    { days: 'Monday – Saturday', time: '11:00 am – 10:00 pm' },
    { days: 'Sunday', time: '2:00 pm – 10:00 pm' },
  ],
  socials: {
    facebook: '',
    instagram: '',
    tiktok: '',
  },

  /**
   * What is checked on every used iPhone before it is listed (shown on each iPhone's page).
   * TODO: keep only what the shop really checks.
   */
  checks: ['Face ID / Touch ID', 'True Tone & display', 'Battery health', 'Cameras & flash', 'Speakers & microphones', 'Wi-Fi, Bluetooth & SIM', 'iCloud / Activation Lock off'],

  currency: 'Rs',
  /** how often the stock is read again from the POS while the site is open */
  refreshSeconds: 60,
};

/** The POS backend the stock comes from (set VITE_API_URL to change it) */
export const API_URL: string = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '')
  || 'https://NovaMobilesBackend.aanduwholesellerllc.com';
