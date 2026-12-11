export type SiteSettings = {
  publicationName: string;
  tagline: string;
  homeKicker: string;
  homeTitle: string;
  homeDescription: string;
  newsHeading: string;
  newsDescription: string;
  storiesHeading: string;
  storiesDescription: string;
  aboutHeading: string;
  aboutBody: string;
  newsletterHeading: string;
  newsletterDescription: string;
  footerTagline: string;
  contactEmail: string;
  navNews: boolean;
  navStories: boolean;
  navAbout: boolean;
  navNewsletter: boolean;
  showTrending: boolean;
  showNewsletter: boolean;
};

export const defaultSiteSettings: SiteSettings = {
  publicationName: 'Daily Donutgula',
  tagline: 'Independent perspectives. Every day.',
  homeKicker: 'THE DAILY EDITION',
  homeTitle: 'A clearer view\nof what matters.',
  homeDescription: 'Independent journalism and original stories for a world that never stands still.',
  newsHeading: 'News & ideas.',
  newsDescription: 'Independent reporting on the forces shaping our lives.',
  storiesHeading: 'Stories that linger.',
  storiesDescription: 'Fiction, history and myth — each clearly told, each worth your time.',
  aboutHeading: 'Curiosity deserves\na place to land.',
  aboutBody: 'This independent digital publication is built around two enduring ideas: understand the world as it is, and imagine what it could be.\n\nOur newsroom brings together careful reporting, clear analysis and original storytelling. In News, we follow the people and ideas reshaping our shared future. In Stories, we make room for memory, myth, possibility and the human experience.\n\nWe believe good publishing respects the reader’s time. Every piece is edited with care, every story is clearly labeled, and every perspective begins with an open mind.',
  newsletterHeading: 'A little more perspective.',
  newsletterDescription: 'Our editors’ selection of essential reporting and original stories.',
  footerTagline: 'Stories and ideas for a world in motion.',
  contactEmail: 'hello@dailygemini.com',
  navNews: true,
  navStories: true,
  navAbout: true,
  navNewsletter: true,
  showTrending: true,
  showNewsletter: true,
};

export function mergeSiteSettings(value?: Partial<SiteSettings> | null): SiteSettings {
  const merged = { ...defaultSiteSettings, ...value };
  // Migrate the old publication name when it is still present in persisted settings.
  if (merged.publicationName === 'Daily Gemini') merged.publicationName = 'Daily Donutgula';
  return merged;
}
