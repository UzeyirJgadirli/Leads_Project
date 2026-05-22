const http = require('http');
const { readFile, stat } = require('fs/promises');
const path = require('path');
const { URL } = require('url');

let scraper = null;
try {
  scraper = require('./scraper');
} catch (e) {
  // scraper optional
}

const rootDir = __dirname;
const port = Number(process.env.PORT || 3000);

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

function send(res, statusCode, body, headers = {}) {
  res.writeHead(statusCode, { 'Access-Control-Allow-Origin': '*', ...headers });
  res.end(body);
}

function sendJson(res, statusCode, payload) {
  send(res, statusCode, JSON.stringify(payload), { 'Content-Type': 'application/json; charset=utf-8' });
}

async function readRequestBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 1_000_000) {
        req.destroy();
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

async function serveStaticFile(res, pathname) {
  const safePath = pathname === '/' ? '/index.html' : pathname;
  const filePath = path.normalize(path.join(rootDir, safePath));
  if (!filePath.startsWith(rootDir)) {
    return send(res, 403, 'Forbidden');
  }

  try {
    const fileStats = await stat(filePath);
    if (fileStats.isDirectory()) {
      return serveStaticFile(res, path.join(pathname, 'index.html'));
    }
    const content = await readFile(filePath);
    const contentType = mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    return send(res, 200, content, { 'Content-Type': contentType });
  } catch (error) {
    if (pathname !== '/' && pathname !== '/index.html') {
      try {
        const indexContent = await readFile(path.join(rootDir, 'index.html'));
        return send(res, 200, indexContent, { 'Content-Type': 'text/html; charset=utf-8' });
      } catch (indexError) {
        return send(res, 500, 'Unable to load index.html');
      }
    }
    return send(res, 404, 'Not found');
  }
}

let accountConnected = false;

// sample leads (lightweight copy of frontend seed data)
let leads = [
  {
    id: 'lead-1',
    name: 'Nigar Aliyeva',
    handle: '@nigarbeautystudio',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=240&q=80',
    followers: '18.4K',
    country: 'Azerbaijan',
    niche: 'Beauty studio',
    lastPost: '2 days ago',
    activity: '86%',
    score: 92,
    message:
      'Hi Nigar, I noticed your studio content converts well. I built a short outreach system for beauty brands that turns profile visits into booked consults. Want me to share the framework?',
  },
  {
    id: 'lead-2',
    name: 'Murat Demir',
    handle: '@muratrealestate',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=240&q=80',
    followers: '42.9K',
    country: 'Turkey',
    niche: 'Luxury real estate',
    lastPost: '5 days ago',
    activity: '74%',
    score: 88,
    message:
      'Murat, your listings could benefit from a lead qualifier that filters serious buyers before they message your team. I can show you a simple AI follow-up flow built for real estate.',
  },
  {
    id: 'lead-3',
    name: 'Sara Johnson',
    handle: '@sara.fitcoach',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=240&q=80',
    followers: '9.8K',
    country: 'United Kingdom',
    niche: 'Fitness coaching',
    lastPost: '1 day ago',
    activity: '91%',
    score: 95,
    message:
      'Sara, I think your audience is ready for a higher-converting DM funnel. I mapped a lightweight message sequence that helps coaches convert comments and story replies into calls.',
  },
];

async function handleApi(req, res, pathname) {
  if (req.method === 'GET' && pathname === '/api/leads') {
    return sendJson(res, 200, leads);
  }

  if (req.method === 'GET' && pathname === '/api/account') {
    return sendJson(res, 200, { connected: accountConnected });
  }

  if (req.method === 'GET' && pathname === '/api/auth/instagram') {
    // Return Instagram's official login page so the popup opens the real Instagram login.
    // Note: automatic session capture requires a scraper or a redirect back to this server.
    return sendJson(res, 200, { authUrl: 'https://www.instagram.com/accounts/login/' });
  }

  if (req.method === 'GET' && pathname === '/api/auth/callback') {
    accountConnected = true;
    // Return a small page that notifies the opener window and then closes
    const html = `<!doctype html><html><head><meta charset="utf-8"></head><body>
      <h3>Connected (demo)</h3>
      <p>You can close this window. This window will close automatically.</p>
      <script>
        try {
          if (window.opener && window.opener.postMessage) {
            window.opener.postMessage({ type: 'instagram-auth', ok: true }, '*');
          }
        } catch (e) {
          // ignore
        }
        setTimeout(() => window.close(), 900);
      </script>
    </body></html>`;
    return send(res, 200, html, { 'Content-Type': 'text/html; charset=utf-8' });
  }

  if (req.method === 'POST' && pathname === '/api/demo-login') {
    const body = await readRequestBody(req);
    const { username, password } = body || {};
    if (!username || !password) return sendJson(res, 400, { error: 'username and password required' });
    accountConnected = true;
    console.log(`Demo login for ${username}`);
    return sendJson(res, 200, { ok: true, connected: true });
  }

  if (req.method === 'POST' && pathname === '/api/send-message') {
    const body = await readRequestBody(req);
    const { leadId, message } = body || {};
    if (!leadId) return sendJson(res, 400, { error: 'leadId required' });
    if (!accountConnected) return sendJson(res, 403, { error: 'No account connected' });
    console.log(`Sending message to ${leadId}:`, message);
    return sendJson(res, 200, { ok: true, message: 'Message queued for delivery' });
  }

  if (req.method === 'POST' && pathname === '/api/start-scrape') {
    const body = await readRequestBody(req);
    const { niche, countries, minFollowers, maxFollowers, limit } = body || {};
    const filters = { niche, countries, minFollowers, maxFollowers, limit };

    const useScraper = process.env.USE_SCRAPER === '1' && scraper && accountConnected;
    if (useScraper) {
      try {
        const session = {};
        const results = await scraper.scrapeInstagram(filters, session);
        return sendJson(res, 200, results || []);
      } catch (err) {
        console.error('scraper error', err);
      }
    }

    let results = leads.slice();
    if (niche) results = results.filter((l) => l.niche.toLowerCase().includes(String(niche).toLowerCase()));
    if (countries) results = results.filter((l) => String(l.country).toLowerCase().includes(String(countries).toLowerCase()));
    if (limit) results = results.slice(0, Number(limit) || results.length);
    return sendJson(res, 200, results);
  }

  return sendJson(res, 404, { error: 'Not found' });
}

const server = http.createServer(async (req, res) => {
  const requestUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = requestUrl.pathname;

  if (req.method === 'OPTIONS') {
    return send(res, 204, '', {
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
  }

  if (pathname.startsWith('/api/')) {
    try {
      return await handleApi(req, res, pathname);
    } catch (error) {
      console.error('API error', error);
      return sendJson(res, 500, { error: 'Internal server error' });
    }
  }

  return serveStaticFile(res, pathname);
});

server.listen(port, () => console.log(`Backend stub listening on http://localhost:${port}`));

