Lead Finder — Demo server
=========================

This folder contains a minimal built-in Node server to support the static frontend demo. It provides stubbed endpoints for:

- `GET /api/leads` — returns sample leads
- `POST /api/start-scrape` — accepts filter payload and returns filtered leads (simulated)
- `POST /api/send-message` — accepts `{ leadId, message }` and simulates sending
- `GET /api/auth/instagram` — returns a fake auth URL (placeholder)
- `GET /api/auth/callback` — demo callback that toggles connection state

Running locally
---------------

1. Start server and open the demo:

```bash
npm start
# then open http://localhost:3000 in your browser
```

The server listens on `http://localhost:3000` and serves the static frontend, so you can run the full demo from that URL without installing packages. Change `API_BASE` in `main.js` if you run the server on a different host/port.

Important notes
---------------
- This demo server is local-only and is NOT secure. Do not use it in production.
- For real Instagram integration use Meta's OAuth flow and the Instagram Graph API. Do not send Instagram credentials from the browser to your backend — use OAuth.
- The `/api/send-message` endpoint is a placeholder; sending messages via Instagram requires API access and proper permissions.

Optional: enable real scraping (local demo only)
------------------------------------------------
If you want to enable the Puppeteer-based demo scraper later, install `puppeteer` and start the server with `USE_SCRAPER=1`:

```bash
npm install puppeteer
# On Windows PowerShell:
$env:USE_SCRAPER = "1"; npm start
```

Notes:
- Scraping Instagram may violate their Terms of Service. Use only for local demos and not for production.
- The demo scraper uses a best-effort approach and may break if Instagram changes its pages.
- For a safer production approach use the official API or a data provider.
# Lead Forge AI CRM

Frontend-only SaaS dashboard for reviewing Instagram leads, editing AI-generated outreach messages, and configuring scraping filters.

## What’s included

- Fixed sidebar with `Leads` and `Filters` navigation
- CRM-style lead cards with profile data, AI score, and editable message areas
- Approve, reject, and edit actions for each lead
- Filter setup screen with follower range, country selection, activity, niche, and lead limit
- Responsive layout with smooth page transitions and card-based organization

## Run locally

Open `index.html` in a browser. The UI is fully frontend-only and does not require a backend to preview.

## Backend handoff notes

- Wire the scrape trigger button to the backend job start endpoint.
- Push scraped lead objects into the lead list when the backend completes a session.
- Persist approvals, rejections, and edited messages in your API or database layer.