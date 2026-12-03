export const SITE = {
  title: 'Rupak Learns',
  description: 'A simple blog for documenting weekly learnings',
  intro: 'Notes from building software with AI agents: what I tried, what I measured, and what changed.',
  // Set via the UMAMI_WEBSITE_ID repo variable in CI; empty or unset means no analytics.
  // `?.` because Node (unit and build tests) loads this file without Vite's import.meta.env.
  umamiWebsiteId: (import.meta.env?.PUBLIC_UMAMI_WEBSITE_ID as string | undefined) || null,
  umamiDomain: 'rlamsal1256.github.io',
};
