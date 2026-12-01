// All words on the page. Edit here; layout lives in src/components.
// `verify` marks a claim that came from the project brief and should be confirmed by Totem before launch
// (see README → "Content to confirm"). Nothing here is invented; public facts link to their sources.

export const hero = {
  title: 'Turning complex business problems into working software.',
  lead: 'Totem Tech is a software lab in Mumbai. We design and build custom software, automation and AI products, and we make Velocity, the prompt co-pilot for people who use AI every day.',
  formerly: 'Formerly Totem Interactive',
  primary: 'Discuss a project',
  secondary: 'Explore Velocity',
  cue: 'Scroll to enter',
};

export const journey = {
  title: 'Choose where to go',
  body: 'Each bubble is a part of our story. Pick one to go straight there, or keep scrolling to see it all in order.',
};

export const who = {
  title: 'We started in games. Now we build for business.',
  body: [
    'Totem began in Mumbai as a studio for games and interactive experiences. That work reached nearly 200,000 downloads and was made with three of the world’s top publishers.',
    'Games taught us to build software people enjoy using: fast, responsive and hard to break. Today we put the same craft into software that runs businesses.',
  ],
  facts: [
    { value: '~200k', label: 'downloads of games and interactive work', verify: true },
    { value: '3', label: 'of the world’s top publishers worked with', verify: true },
    { value: '2022', label: 'founded in Mumbai' },
  ],
};

// the shelf beside "Who we are": the work itself, each tile opens its case study in Our work
export const whoShelf = { title: 'What we’ve shipped', hint: 'Open a case study' };

export type ServiceId = 'automation' | 'legacy' | 'websites' | 'autonomous' | 'custom' | 'ecommerce' | 'partners';

export const problems = {
  title: 'Where businesses lose time and money',
  body: 'Most of the work we take on starts with one of these. Pick the one that sounds familiar to see how we fix it.',
  items: [
    { title: 'Operations that cost too much', text: 'Work that needs more people, hours or tools than it should.', service: 'automation' as ServiceId },
    { title: 'Manual, repetitive work', text: 'Copying, checking and chasing that software could do for you.', service: 'automation' as ServiceId },
    { title: 'Legacy systems', text: 'Old tools nobody wants to touch and everybody depends on.', service: 'legacy' as ServiceId },
    { title: 'Disconnected experiences', text: 'Customers and teams jumping between apps that don’t talk to each other.', service: 'custom' as ServiceId },
    { title: 'Websites that don’t convert', text: 'Visitors who arrive, look around and leave without getting in touch.', service: 'websites' as ServiceId },
    { title: 'Product bottlenecks', text: 'Features stuck in a queue, and users dropping off halfway through.', service: 'partners' as ServiceId },
  ],
};

// Proposed segments (brief): confirm against Totem’s own customer data.
export const serve = {
  title: 'Who we work with',
  body: 'Three kinds of people come to us. Each needs something different, so each has its own way in.',
  verify: true,
  paths: [
    {
      id: 'enterprise', who: 'Business leaders', title: 'Established businesses',
      need: 'You run a business that works, but too much of it runs on manual effort, old systems or tools that don’t fit.',
      offer: 'Automation, digitisation and custom software, scoped around the numbers you care about.',
      cta: 'See what we build', target: 'build',
    },
    {
      id: 'founders', who: 'Founders', title: 'Startups and product teams',
      need: 'You have a product to ship or grow, and need people who design, build and think about the business with you.',
      offer: 'A product partner from first prototype to launch and every release after.',
      cta: 'Talk about your product', target: 'connect',
    },
    {
      id: 'ai', who: 'People who use AI', title: 'Professionals and organisations using AI',
      need: 'You or your team use ChatGPT, Claude or other AI tools daily and want better results without becoming prompt engineers.',
      offer: 'Velocity: better prompts in one click, inside the tools you already use.',
      cta: 'Explore Velocity', target: 'velocity',
    },
  ],
};

export const build = {
  title: 'What we build',
  body: 'Pick a service to see what it covers.',
  services: [
    { id: 'automation' as ServiceId, name: 'Business automation', short: 'Custom-built workflows',
      text: 'Software that takes repetitive work off your team: approvals, data entry, reconciliation, reporting and follow-ups, built around how you already work.',
      covers: ['Workflow and approval systems', 'Integrations between the tools you use', 'Scheduled reports and alerts'] },
    { id: 'legacy' as ServiceId, name: 'Legacy digitisation', short: 'Old systems, rebuilt',
      text: 'We move paper, spreadsheets and ageing software onto modern systems in stages, so the business keeps running while it changes.',
      covers: ['Process and data mapping', 'Phased migration', 'Training and hand-over'] },
    { id: 'websites' as ServiceId, name: 'Websites that convert', short: 'Authoritative, fast, measured',
      text: 'Fast, credible websites built around one job: turning the right visitors into enquiries. Positioning, copy, design and build in one team.',
      covers: ['Positioning and copywriting', 'Design system and build', 'Analytics and conversion tracking'] },
    { id: 'autonomous' as ServiceId, name: 'Self-driving applications', short: 'Software that acts',
      text: 'Applications that watch, decide and act on routine work by themselves, using AI where it helps and clear rules where it matters.',
      covers: ['AI agents for defined tasks', 'Human review where it counts', 'Audit trails and controls'] },
    { id: 'custom' as ServiceId, name: 'Custom software and web apps', short: 'Built to fit',
      text: 'Internal tools, customer portals and platforms that connect your teams and customers in one place.',
      covers: ['Web and mobile applications', 'Dashboards and portals', 'APIs and integrations'] },
    { id: 'ecommerce' as ServiceId, name: 'Ecommerce', short: 'Stores people finish buying from',
      text: 'Storefronts and checkout journeys that load fast and remove the reasons people leave.',
      covers: ['Storefront design and build', 'Checkout and payment flows', 'Catalogue and order tooling'] },
    { id: 'partners' as ServiceId, name: 'Product partnerships', short: 'For founders',
      text: 'A product team for founders: strategy, design and engineering from the first prototype through launch and growth.',
      covers: ['Prototype and MVP', 'Launch and iteration', 'A long-term team that knows your product'] },
  ],
};

// Real Totem work, from public sources (store listings, Velocity's own site, press). Every number below is
// what the linked source says; nothing is estimated. See README → "Where the facts come from".
export type CaseStudy = {
  id: 'crakk' | 'velocity' | 'cothinker' | 'games';
  tag: string; title: string; summary: string;
  facts: [string, string][];
  sections: { title: string; text: string }[];
  links: { label: string; href: string }[];
};

export const work = {
  title: 'Our work',
  body: 'A film tie-in game, two AI products of our own and the mobile games we started with.',
  hint: 'Swipe left or right to browse',
  open: 'Read the case study',
  cases: [
    {
      id: 'crakk', tag: 'Film tie-in game', title: 'Crakk: The Run',
      summary: 'An endless runner inspired by the 2024 Hindi action film Crakk: Jeetegaa Toh Jiyegaa. You play the hero Vidyut Jammwal plays in the film, on the run through Mumbai.',
      facts: [['100K+', 'downloads on Google Play'], ['2', 'platforms: Android and iOS'], ['AR', 'mode added in a later update']],
      sections: [
        { title: 'What we built', text: 'A daredevil on the run from the police after risky stunts, sprinting, jumping and sliding through Mumbai: open sewers, speeding trains, crowded bazaars, Dhobi Ghat, slum rooftops and metro skywalks. It has hand-painted art, an immersive soundtrack, power-ups (shield, magnet, score multiplier and a hero dash) and unlockable skins.' },
        { title: 'Where it runs', text: 'Free to play on Android and iOS. Version 2.0.3 added an AR mode.' },
        { title: 'Results so far', text: '100K+ downloads on Google Play, rated 3.9 from about 270 reviews.' },
        { title: 'In the press', text: 'Reporting on the film’s trailer launch, Free Press Journal wrote that Vidyut Jammwal launched “a game which is themed across Crakk”. The report doesn’t name the game.' },
      ],
      links: [
        { label: 'Google Play listing', href: 'https://play.google.com/store/apps/details?id=com.toteminteractive.crakkktherun' },
        { label: 'App Store listing', href: 'https://apps.apple.com/us/app/crakk-the-run/id6473084292' },
        { label: 'Trailer launch report, Free Press Journal', href: 'https://www.freepressjournal.in/amp/entertainment/crakk-trailer-vidyut-jammwal-arjun-rampal-lock-horns-in-indias-first-extreme-sports-action-film-watch' },
      ],
    },
    {
      id: 'velocity', tag: 'Our own AI product', title: 'Velocity',
      summary: 'A prompt co-pilot that turns what you type into a clear, context-aware prompt in one click, inside ChatGPT, Claude, Gemini and other AI tools (40+ in all).',
      facts: [['~10,000', 'professionals using it'], ['50,000+', 'prompts enhanced'], ['#8', 'on Product Hunt’s daily leaderboard at launch']],
      sections: [
        { title: 'What we built', text: 'A Chrome extension that works inside AI tools, the Prompt Studio web app, a Prompt Library with collections and version history, memory that carries context from one AI tool to another, and five modes for different work (Flash, Best, Build, Research and Media).' },
        { title: 'For companies', text: 'Velocity Enterprise adds shared company context, output guardrails, admin controls, audit logs, usage insights and SSO, and works with ChatGPT, Claude, Gemini and custom models without changing how teams already work.' },
        { title: 'Results so far', text: 'Nearly 10,000 professionals, 50,000+ prompts enhanced and 10,000+ hours saved, by Velocity’s own count. It placed #8 on Product Hunt’s daily leaderboard at its January 2025 launch and is rated 5.0 on the Chrome Web Store.' },
      ],
      links: [
        { label: 'thinkvelocity.ai', href: 'https://thinkvelocity.ai' },
        { label: 'Chrome Web Store listing', href: 'https://chromewebstore.google.com/detail/ggiecgdncaiedmdnbmgjhpfniflebfpa' },
        { label: 'Velocity Enterprise', href: 'https://thinkvelocity.ai/enterprise' },
      ],
    },
    {
      id: 'cothinker', tag: 'Our own AI product, on Android', title: 'CoThinker: AI Keyboard',
      summary: 'An Android keyboard that brings AI writing help into any app, so a rough thought becomes a ready-to-send message without leaving WhatsApp, Slack, Gmail or LinkedIn.',
      facts: [['<1 s', 'AI enhancement while you type'], ['4', 'tones to switch between'], ['None', 'of your keystrokes stored']],
      sections: [
        { title: 'What we built', text: 'Sub-second AI enhancement in any text field, Voice Scribe (say a messy thought, get an organised message), a tone shifter (Professional, Friendly, Persuasive, Direct), one-tap prompt polishing in ChatGPT, Claude and Gemini, and live voice dictation.' },
        { title: 'Privacy', text: 'Keystrokes are not logged or stored, and passwords and other sensitive fields stay on the phone.' },
        { title: 'Where it runs', text: 'Android, on Google Play. Updated in October 2026.' },
      ],
      links: [
        { label: 'Google Play listing', href: 'https://play.google.com/store/apps/details?id=ai.cothinker.keyboard' },
      ],
    },
    {
      id: 'games', tag: 'Where we started', title: 'Mobile games',
      summary: 'Totem’s own mobile games, published under Totem Interactive on the App Store alongside Crakk: The Run.',
      facts: [['3', 'games on Totem’s App Store page'], ['2', 'stores: Google Play and the App Store'], ['2022', 'founded in Mumbai']],
      sections: [
        { title: 'What we made', text: 'Gunsmith, a mission-based shooter where you assemble your own weapons from parts and unlock new attachments as you win. Number Cakes 3D, a puzzle where you cut and decorate cakes into numbers and letters in a limited number of moves.' },
        { title: 'Where they run', text: 'Both are free on the App Store under Totem Interactive. Crakk: The Run is on the App Store and Google Play.' },
      ],
      links: [
        { label: 'Gunsmith on the App Store', href: 'https://apps.apple.com/us/app/gunsmith/id6460006703' },
        { label: 'Number Cakes 3D on the App Store', href: 'https://apps.apple.com/us/app/id6464115264' },
        { label: 'Totem Interactive on the App Store', href: 'https://apps.apple.com/us/developer/totem-interactive/id1697852456' },
        { label: 'Totem Interactive on Google Play', href: 'https://play.google.com/store/apps/dev?id=5004148239474333677' },
      ],
    },
  ] as CaseStudy[],
};

export const velocity = {
  name: 'Velocity',
  title: 'Better answers from AI, without learning prompt engineering.',
  body: 'Velocity turns what you type into a clear, context-aware prompt in one click. It works inside the AI tools you already use, so there is nothing new to switch to.',
  // figures as published on thinkvelocity.ai (December 2026)
  stats: [
    { value: '~10,000', label: 'professionals using Velocity' },
    { value: '50,000+', label: 'prompts enhanced' },
    { value: '10,000+', label: 'hours saved' },
  ],
  features: [
    { id: 'extension', name: 'Chrome extension', text: 'One-click enhancement inside ChatGPT, Claude, Gemini and 40+ AI tools in all.' },
    { id: 'studio', name: 'Prompt Studio', text: 'Your own workspace, with saved history and longer sessions, all in one place.' },
    { id: 'library', name: 'Prompt Library', text: 'Ready-made prompts to reuse, plus your own collections with version history.' },
    { id: 'enterprise', name: 'Enterprise', text: 'Shared company context, guardrails, audit logs and SSO for whole teams.' },
  ],
  plans: [
    { name: 'Free', text: '10 enhancements a week, the extension and the Prompt Library' },
    { name: 'Pro', text: 'Unlimited, with all five modes and memory across AI tools' },
    { name: 'Enterprise', text: 'Shared context, admin controls, audit logs and SSO' },
  ],
  demo: { rough: 'Your rough idea', action: 'Enhance', clear: 'A clear prompt, with context' },
  primary: 'Try Velocity',
  chrome: 'Add to Chrome',
  team: 'Velocity for your team',
};

export const process = {
  title: 'How we work',
  body: 'Every project follows the same eight steps, from the first conversation to the numbers after launch.',
  steps: [
    { title: 'Understand the business', text: 'How you make money, where time goes and what success looks like.' },
    { title: 'Find what’s broken', text: 'The slow, costly or confusing parts, backed by data where we can get it.' },
    { title: 'Map the whole experience', text: 'Every person, screen and hand-off, from start to finish.' },
    { title: 'Design the solution', text: 'Flows and interfaces you can click through before we write production code.' },
    { title: 'Build and integrate', text: 'Production code, connected to the systems you already run.' },
    { title: 'Test and refine', text: 'With real users and real data, until it holds up.' },
    { title: 'Launch', text: 'A planned release, watched closely from the first hour.' },
    { title: 'Measure and improve', text: 'We track the numbers we agreed on and keep improving them.' },
  ],
};

export const why = {
  title: 'Why Totem',
  body: 'You work directly with the people who design and build your product, and they stay accountable for whether it works.',
  groups: [
    { name: 'Judgement', text: 'Deciding what to build and how it should feel.',
      items: ['Design judgement', 'Product intuition', 'Business understanding', 'Brand positioning', 'Conversion psychology', 'Copywriting'] },
    { name: 'Engineering', text: 'Building it properly.',
      items: ['Technical engineering', 'Production-quality frontend', 'Performance and responsiveness', 'Design systems', 'Motion design', 'Accessibility'] },
    { name: 'Partnership', text: 'Owning the result with you.',
      items: ['Direct collaboration with your team', 'Ownership of outcomes', 'Analytics that show what changed'] },
  ],
};

export const funnel = {
  title: 'Two ways to start',
  body: 'Whether you need a team to build something or a tool to work better with AI, here is what happens next.',
  services: {
    name: 'Build something with us', steps: [
      { label: 'Your business problem', target: 'problems' },
      { label: 'The right service', target: 'build' },
      { label: 'Proof it works', target: 'work' },
      { label: 'Project enquiry', target: 'connect', interest: 'services' as const },
      { label: 'Consultation call', note: 'We reply to scope it with you' },
    ],
  },
  velocity: {
    name: 'Use Velocity', steps: [
      { label: 'Your AI workflow problem', target: 'velocity' },
      { label: 'What Velocity does', target: 'velocity' },
      { label: 'See it work', target: 'velocity' },
      { label: 'Try Velocity', href: 'velocity' },
      { label: 'Set up your team', target: 'connect', interest: 'velocity' as const },
    ],
  },
};

export const connect = {
  title: 'Tell us what’s slowing you down.',
  body: 'A few lines are enough. We read every message and reply to plan the next step with you.',
  submit: 'Start a conversation',
  timelines: ['Not sure yet', 'Within a month', '1–3 months', '3–6 months', 'Later this year'],
};

export const footer = {
  line: 'Totem Tech is a software lab in Mumbai, formerly Totem Interactive.',
  address: 'Shree Krishna Complex, Veera Desai Industrial Estate, Andheri West, Mumbai 400053',
  email: 'support@toteminteractive.in',
  social: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/totem-interactive' },
    { label: 'Instagram', href: 'https://www.instagram.com/totem.interactive/' },
    { label: 'YouTube', href: 'https://www.youtube.com/@TotemInteractive' },
  ],
};
