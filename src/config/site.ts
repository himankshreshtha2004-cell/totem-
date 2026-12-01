// Where enquiries go. Set ONE of these in .env.local / Vercel project settings:
//   NEXT_PUBLIC_FORM_ENDPOINT  a URL that accepts a JSON POST (Formspree, Getform, your own API route)
//   NEXT_PUBLIC_CONTACT_EMAIL  falls back to opening the visitor's email app with the enquiry filled in
export const SITE = {
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT ?? '',
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || 'support@toteminteractive.in', // Totem's public support address (Google Play listing for CoThinker)
  velocityUrl: 'https://thinkvelocity.ai',
  chromeStoreUrl: 'https://chromewebstore.google.com/detail/ggiecgdncaiedmdnbmgjhpfniflebfpa',
};
