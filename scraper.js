// scraper.js — lightweight Puppeteer skeleton for local demo scraping
// WARNING: scraping Instagram may violate their Terms of Service. Use only for local demo/proof-of-concept.

const DEFAULT_LIMIT = 10;

async function scrapeInstagram(filters = {}, session = null) {
  // Lazy require so the app still runs if puppeteer isn't installed.
  let puppeteer;
  try {
    puppeteer = require('puppeteer');
  } catch (err) {
    throw new Error('Puppeteer not installed. Install it and set USE_SCRAPER=1 to enable real scraping.');
  }

  const { niche, countries, limit } = filters || {};
  const max = Number(limit) || DEFAULT_LIMIT;

  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox', '--disable-setuid-sandbox'] });
  const page = await browser.newPage();

  try {
    // If session cookies were provided, set them here (expects array of cookie objects)
    if (session && Array.isArray(session.cookies)) {
      await page.setCookie(...session.cookies);
    }

    // Simple strategy: if `niche` is present, visit the hashtag page and collect usernames from recent posts.
    let usernames = [];
    if (niche) {
      const tag = String(niche).trim().toLowerCase().replace(/[^a-z0-9]+/g, '');
      const tagUrl = `https://www.instagram.com/explore/tags/${encodeURIComponent(tag)}/`;
      await page.goto(tagUrl, { waitUntil: 'networkidle2', timeout: 30000 });

      // collect anchors that look like post links, then extract usernames from post pages
      const postLinks = await page.$$eval('article a', (nodes) => nodes.map((n) => n.href).slice(0, 12));
      for (const href of postLinks) {
        try {
          await page.goto(href, { waitUntil: 'networkidle2', timeout: 20000 });
          const username = await page.$eval('header a', (a) => a.textContent.trim());
          if (username && !usernames.includes(username)) usernames.push(username);
          if (usernames.length >= max) break;
        } catch (e) {
          // ignore post errors and continue
        }
      }
    }

    // Fallback: if no usernames collected, search explore page or return empty
    if (!usernames.length) {
      await browser.close();
      return [];
    }

    const results = [];
    for (const user of usernames.slice(0, max)) {
      try {
        const profileUrl = `https://www.instagram.com/${user.replace('@', '')}/`;
        await page.goto(profileUrl, { waitUntil: 'networkidle2', timeout: 20000 });
        const name = await page.$eval('header h1', (h) => h?.textContent?.trim()).catch(() => '');
        const avatar = await page.$eval('header img', (img) => img.src).catch(() => '');
        const bio = await page.$eval('header section div', (d) => d?.textContent?.trim()).catch(() => '');

        results.push({
          id: `ig-${user.replace('@', '')}`,
          name: name || user.replace('@', ''),
          handle: '@' + user.replace('@', ''),
          avatar: avatar || '',
          followers: 'unknown',
          country: countries || 'unknown',
          niche: niche || 'unknown',
          lastPost: 'unknown',
          activity: 'unknown',
          score: Math.floor(Math.random() * 40) + 60,
          message: `Hi ${name || user}, I found your profile relevant to ${niche}.`,
        });
      } catch (e) {
        // ignore profile errors
      }
    }

    await browser.close();
    return results;
  } catch (err) {
    await browser.close().catch(() => {});
    throw err;
  }
}

module.exports = { scrapeInstagram };
