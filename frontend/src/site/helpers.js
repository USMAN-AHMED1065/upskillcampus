// small functions used by the public site

export const SITE_NAME = import.meta.env.VITE_SITE_NAME || 'My Blog';

// turns html into plain text (safe, the browser does not run anything while doing this)
export function htmlToText(html) {
  if (!html) return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}

export function makeExcerpt(html, maxLength = 160) {
  const text = htmlToText(html);
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
}

// about 200 words are read in a minute
export function readingTime(html) {
  const words = htmlToText(html).split(' ').filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function formatDate(dateText) {
  return new Date(dateText).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

// the home page has the slug "home" but its link is just "/"
export function pageUrl(slug) {
  return slug === 'home' ? '/' : '/' + slug;
}
