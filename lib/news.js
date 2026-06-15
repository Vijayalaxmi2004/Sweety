import Parser from 'rss-parser';

const parser = new Parser();

/**
 * Fetches news from Google News RSS feeds based on specified options.
 * 
 * @param {Object} options
 * @param {string} [options.search] - A keyword or query to search for.
 * @param {string} [options.topic] - A specific news topic (e.g. TECHNOLOGY, BUSINESS).
 * @param {number} [options.limit=10] - Maximum number of articles to return.
 * @param {string} [options.region='US'] - Two-letter country/region code.
 * @param {string} [options.language='en'] - Two-letter language code.
 * @returns {Promise<Array<{title: string, link: string, pubDate: string, source: string}>>}
 */
export async function fetchNews({
  search,
  topic,
  limit = 10,
  region = 'US',
  language = 'en'
} = {}) {
  // Normalize parameters
  const gl = region.toUpperCase();
  const hl = language.toLowerCase();
  const ceid = `${gl}:${hl}`;

  const params = new URLSearchParams({ hl, gl, ceid });
  let url = 'https://news.google.com/rss';

  if (search) {
    url = `https://news.google.com/rss/search?q=${encodeURIComponent(search)}&${params.toString()}`;
  } else if (topic) {
    url = `https://news.google.com/rss/headlines/section/topic/${topic.toUpperCase()}?${params.toString()}`;
  } else {
    url = `https://news.google.com/rss?${params.toString()}`;
  }

  try {
    const feed = await parser.parseURL(url);
    const items = feed.items || [];
    
    // Parse articles and return mapped information
    return items.slice(0, limit).map(item => ({
      title: item.title,
      link: item.link,
      pubDate: item.pubDate,
      source: item.source ? item.source._ : 'Google News'
    }));
  } catch (error) {
    // Check if error is related to SSL certificate verification
    if (
      error.message.includes('certificate') ||
      error.message.includes('CERT') ||
      error.message.includes('unable to verify')
    ) {
      console.warn('\x1b[33m%s\x1b[0m', 'Warning: SSL certificate verification failed. Retrying with SSL verification disabled...');
      process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
      try {
        const feed = await parser.parseURL(url);
        const items = feed.items || [];
        return items.slice(0, limit).map(item => ({
          title: item.title,
          link: item.link,
          pubDate: item.pubDate,
          source: item.source ? item.source._ : 'Google News'
        }));
      } catch (retryError) {
        throw new Error(`Failed to fetch Google News after disabling SSL check: ${retryError.message}`);
      }
    }
    throw new Error(`Failed to fetch Google News: ${error.message}`);
  }
}
