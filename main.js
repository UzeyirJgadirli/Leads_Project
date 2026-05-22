const leadList = document.getElementById('lead-list');
const views = {
  leads: document.getElementById('leads-view'),
  filters: document.getElementById('filters-view'),
};
const navButtons = document.querySelectorAll('.nav-item');
const statTotal = document.getElementById('stat-total');
const statApproved = document.getElementById('stat-approved');
const statPending = document.getElementById('stat-pending');
const filtersForm = document.getElementById('filters-form');
const scrapeButton = document.getElementById('scrape-button');
const sessionSummary = document.getElementById('session-summary');
const countriesInput = document.getElementById('countries-input');
const countryDropdown = document.getElementById('country-dropdown');
const countryTrigger = document.getElementById('country-trigger');
const countryTriggerLabel = document.getElementById('country-trigger-label');
const countryMenu = document.getElementById('country-menu');
const connectButton = document.getElementById('connect-button');
const toast = document.createElement('div');

toast.className = 'toast';
document.body.appendChild(toast);

let seedLeads = [];

// Local demo fallback leads so the UI works when no backend (no npm/node) is available.
const DEFAULT_SEED_LEADS = [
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
  {
    id: 'lead-4',
    name: 'Leo Martins',
    handle: '@leomarkets',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=240&q=80',
    followers: '7.2K',
    country: 'United States',
    niche: 'Marketing agency',
    lastPost: '8 hours ago',
    activity: '79%',
    score: 84,
    message:
      'Leo, your agency content suggests strong inbound demand. I have a message template that opens conversations with founders without sounding automated. Should I send a sample?',
  },
];

// API base for backend endpoints. Adjust if your backend runs on a different host/port.
const API_BASE = 'http://localhost:3000/api';

async function fetchLeadsFromAPI() {
  try {
    const res = await fetch(`${API_BASE}/leads`);
    if (!res.ok) throw new Error('Failed to fetch leads');
    const data = await res.json();
    seedLeads = Array.isArray(data) ? data : [];
  } catch (err) {
    // fallback to local demo leads so UI still works without a backend
    seedLeads = DEFAULT_SEED_LEADS.slice();
    console.error('Error fetching leads:', err);
  }
}

const approvedLeads = new Set();
const rejectedLeads = new Set();

const countryData = [
  'AD','AE','AF','AG','AI','AL','AM','AO','AQ','AR','AS','AT','AU','AW','AX','AZ',
  'BA','BB','BD','BE','BF','BG','BH','BI','BJ','BL','BM','BN','BO','BQ','BR','BS','BT','BV','BW','BY','BZ',
  'CA','CC','CD','CF','CG','CH','CI','CK','CL','CM','CN','CO','CR','CU','CV','CW','CX','CY','CZ',
  'DE','DJ','DK','DM','DO','DZ',
  'EC','EE','EG','EH','ER','ES','ET',
  'FI','FJ','FK','FM','FO','FR',
  'GA','GB','GD','GE','GF','GG','GH','GI','GL','GM','GN','GP','GQ','GR','GS','GT','GU','GW','GY',
  'HK','HM','HN','HR','HT','HU',
  'ID','IE','IL','IM','IN','IO','IQ','IR','IS','IT',
  'JE','JM','JO','JP',
  'KE','KG','KH','KI','KM','KN','KP','KR','KW','KY','KZ',
  'LA','LB','LC','LI','LK','LR','LS','LT','LU','LV','LY',
  'MA','MC','MD','ME','MF','MG','MH','MK','ML','MM','MN','MO','MP','MQ','MR','MS','MT','MU','MV','MW','MX','MY','MZ',
  'NA','NC','NE','NF','NG','NI','NL','NO','NP','NR','NU','NZ',
  'OM',
  'PA','PE','PF','PG','PH','PK','PL','PM','PN','PR','PS','PT','PW','PY',
  'QA',
  'RE','RO','RS','RU','RW',
  'SA','SB','SC','SD','SE','SG','SH','SI','SJ','SK','SL','SM','SN','SO','SR','SS','ST','SV','SX','SY','SZ',
  'TC','TD','TF','TG','TH','TJ','TK','TL','TM','TN','TO','TR','TT','TV','TW','TZ',
  'UA','UG','UM','US','UY','UZ',
  'VA','VC','VE','VG','VI','VN','VU',
  'WF','WS',
  'XK',
  'YE','YT','ZA','ZM','ZW',
];

const countryNames = new Intl.DisplayNames(['en'], { type: 'region' });

function codeToFlag(code) {
  return code
    .split('')
    .map((character) => String.fromCodePoint(127397 + character.charCodeAt(0)))
    .join('');
}

function countryLabel(code) {
  if (code === 'XK') return 'Kosovo';
  return countryNames.of(code) || code;
}

function populateCountries() {
  const defaultCode = 'AZ';
  const options = countryData.map((code) => {
    const name = countryLabel(code);
    const flag = codeToFlag(code);
    return { code, name, flag };
  });

  countryMenu.innerHTML = options
    .map(
      ({ code, name, flag }) => `
        <button type="button" class="country-option${code === defaultCode ? ' selected' : ''}" data-flag="${flag}" data-name="${name}">
          <span class="country-option-flag">${flag}</span>
          <span class="country-option-name">${name}</span>
        </button>
      `,
    )
    .join('');

  const defaultOption = options.find((option) => option.code === defaultCode) || options[0];
  setSelectedCountry(defaultOption.flag, defaultOption.name);
}

function setSelectedCountry(flag, name) {
  countriesInput.value = name;
  countryTriggerLabel.innerHTML = `<span class="country-option-flag">${flag}</span><span class="country-option-name">${name}</span>`;

  countryMenu.querySelectorAll('.country-option').forEach((option) => {
    option.classList.toggle('selected', option.dataset.flag === flag && option.dataset.name === name);
  });
}

function toggleCountryDropdown(forceOpen) {
  const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : !countryDropdown.classList.contains('open');
  countryDropdown.classList.toggle('open', shouldOpen);
  countryTrigger.setAttribute('aria-expanded', String(shouldOpen));
}

function formatBadgeState(leadId) {
  if (approvedLeads.has(leadId)) return 'approved';
  if (rejectedLeads.has(leadId)) return 'rejected';
  return 'pending';
}

function syncStatusBadge(card, leadId) {
  const badge = card?.querySelector('.status-badge');
  if (!badge) return;

  const state = formatBadgeState(leadId);
  badge.className = `status-badge ${state}`;
  badge.innerHTML = `<span>Status</span><strong>${state.charAt(0).toUpperCase() + state.slice(1)}</strong>`;
}

function renderStats() {
  statTotal.textContent = String(seedLeads.length);
  statApproved.textContent = String(approvedLeads.size);
  statPending.textContent = String(seedLeads.length - approvedLeads.size - rejectedLeads.size);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove('show'), 2200);
}

populateCountries();


function renderLeads() {
  if (!seedLeads.length) {
    leadList.innerHTML = '<div class="empty-state">No leads yet. Start a scraping session from the Filters page.</div>';
    renderStats();
    return;
  }

  leadList.innerHTML = seedLeads
    .map(
      (lead) => `
        <article class="lead-card" data-lead-id="${lead.id}">
          <div class="lead-card-top">
            <div class="profile">
              <img class="avatar" src="${lead.avatar}" alt="${lead.name} profile picture" />
              <div>
                <p class="lead-name">${lead.name}</p>
                <div class="lead-handle">${lead.handle}</div>
              </div>
            </div>
            <div class="lead-metrics">
              <div class="metric"><span>Followers</span><strong>${lead.followers}</strong></div>
              <div class="metric"><span>Country</span><strong>${lead.country}</strong></div>
              <div class="metric"><span>Niche</span><strong>${lead.niche}</strong></div>
              <div class="metric"><span>Last post</span><strong>${lead.lastPost}</strong></div>
              <div class="status-badge ${formatBadgeState(lead.id)}"><span>Status</span><strong>${formatBadgeState(lead.id).toUpperCase()}</strong></div>
            </div>
          </div>

          <div class="message-block">
            <div class="message-label">
              <span>AI-generated outreach message</span>
            </div>
            <textarea class="message-box" aria-label="Message for ${lead.name}">${lead.message}</textarea>
          </div>

          <div class="lead-actions">
            <button class="action-button approve" data-action="approve" data-id="${lead.id}">Approve</button>
            <button class="action-button reject" data-action="reject" data-id="${lead.id}">Reject</button>
            <button class="action-button edit" data-action="edit" data-id="${lead.id}">Edit Message</button>
          </div>
        </article>
      `,
    )
    .join('');

  renderStats();
}

function setView(view) {
  Object.entries(views).forEach(([key, element]) => {
    element.classList.toggle('active', key === view);
  });

  navButtons.forEach((button) => button.classList.toggle('active', button.dataset.view === view));
}

navButtons.forEach((button) => {
  button.addEventListener('click', () => setView(button.dataset.view));
});

countryTrigger.addEventListener('click', () => toggleCountryDropdown());

countryMenu.addEventListener('click', (event) => {
  const option = event.target.closest('.country-option');
  if (!option) return;
  setSelectedCountry(option.dataset.flag, option.dataset.name);
  toggleCountryDropdown(false);
});

document.addEventListener('click', (event) => {
  if (!countryDropdown.contains(event.target)) {
    toggleCountryDropdown(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    toggleCountryDropdown(false);
  }
});

leadList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;

  const { action, id } = button.dataset;
  const card = button.closest('.lead-card');
  const badge = card?.querySelector('.status-badge');

  if (action === 'approve') {
    approvedLeads.add(id);
    rejectedLeads.delete(id);
    card?.querySelector('[data-action="reject"]')?.classList.remove('rejected-state');
    button.classList.add('approved-state');
    showToast('Lead approved for outreach. Sending message...');

    // send message via backend (attempt)
    (async () => {
      try {
        const messageBox = card?.querySelector('.message-box');
        const payload = { leadId: id, message: messageBox?.value || '' };
        const res = await fetch(`${API_BASE}/send-message`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error('Failed to send message');
        const json = await res.json();
        showToast(json?.message || 'Message send queued');
      } catch (err) {
        console.error('send-message error', err);
        showToast('Failed to send message (see console)');
      }
    })();
  }

  if (action === 'reject') {
    rejectedLeads.add(id);
    approvedLeads.delete(id);
    card?.querySelector('[data-action="approve"]')?.classList.remove('approved-state');
    button.classList.add('rejected-state');
    showToast('Lead marked as rejected.');
  }

  if (action === 'edit') {
    const messageBox = card?.querySelector('.message-box');
    messageBox?.focus();
    messageBox?.setSelectionRange(messageBox.value.length, messageBox.value.length);
    showToast('Message editor focused.');
  }

  syncStatusBadge(card, id);

  renderStats();
});

filtersForm.addEventListener('submit', (event) => {
  event.preventDefault();
  scrapeButton.disabled = true;
  scrapeButton.textContent = 'Scraping...';

  const formData = new FormData(filtersForm);
  const payload = {
    minFollowers: formData.get('minFollowers') || null,
    maxFollowers: formData.get('maxFollowers') || null,
    countries: countriesInput.value || null,
    activity: formData.get('recentActivity') || null,
    niche: formData.get('niche') || null,
    limit: formData.get('leadLimit') || null,
  };

  sessionSummary.textContent = `Scraping ${payload.limit || 'N'} leads for ${payload.niche || 'any'} in ${payload.countries || 'any country'}.`;

  (async () => {
    try {
      const res = await fetch(`${API_BASE}/start-scrape`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Scrape request failed');
      const data = await res.json();
      // backend returns an array of leads
      seedLeads = Array.isArray(data) ? data : [];
      showToast('Scraping session complete. New leads loaded.');
      setView('leads');
    } catch (err) {
      console.error('start-scrape error', err);
      // fallback: perform local filtering on DEFAULT_SEED_LEADS so the demo works without a backend
      const local = DEFAULT_SEED_LEADS.slice();
      let results = local;
      if (payload.niche) results = results.filter((l) => String(l.niche).toLowerCase().includes(String(payload.niche).toLowerCase()));
      if (payload.countries) results = results.filter((l) => String(l.country).toLowerCase().includes(String(payload.countries).toLowerCase()));
      if (payload.limit) results = results.slice(0, Number(payload.limit) || results.length);
      seedLeads = results;
      showToast('Using local demo leads (no backend).');
      setView('leads');
    } finally {
      scrapeButton.disabled = false;
      scrapeButton.textContent = 'Start Scraping';
      renderLeads();
    }
  })();
});

async function startScrapeWithPayload(payload) {
  scrapeButton.disabled = true;
  scrapeButton.textContent = 'Scraping...';
  sessionSummary.textContent = `Scraping ${payload.limit || 'N'} leads for ${payload.niche || 'any'} in ${payload.countries || 'any country'}.`;
  try {
    const res = await fetch(`${API_BASE}/start-scrape`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Scrape request failed');
    const data = await res.json();
    seedLeads = Array.isArray(data) ? data : [];
    showToast('Scraping session complete. New leads loaded.');
    setView('leads');
  } catch (err) {
    console.error('start-scrape error', err);
    // fallback local filtering
    const local = DEFAULT_SEED_LEADS.slice();
    let results = local;
    if (payload.niche) results = results.filter((l) => String(l.niche).toLowerCase().includes(String(payload.niche).toLowerCase()));
    if (payload.countries) results = results.filter((l) => String(l.country).toLowerCase().includes(String(payload.countries).toLowerCase()));
    if (payload.limit) results = results.slice(0, Number(payload.limit) || results.length);
    seedLeads = results;
    showToast('Using local demo leads (no backend).');
    setView('leads');
  } finally {
    scrapeButton.disabled = false;
    scrapeButton.textContent = 'Start Scraping';
    renderLeads();
  }
}

// Initial load: fetch account status and leads from backend
(async () => {
  try {
    // attempt to fetch leads from backend
    await fetchLeadsFromAPI();
  } catch (err) {
    console.error('Initial fetch error', err);
  }
  renderLeads();
})();

// Connect button: open popup to auth endpoint, wait for postMessage, then start scrape
if (connectButton) {
  connectButton.addEventListener('click', async () => {
    try {
      connectButton.disabled = true;
      connectButton.textContent = 'Connecting...';
      const res = await fetch(`${API_BASE}/auth/instagram`);
      if (!res.ok) throw new Error('Auth request failed');
      const data = await res.json();
      const authUrl = data?.authUrl || '/api/auth/callback';
      const popup = window.open(authUrl, 'ig_auth', 'width=600,height=700');
      if (!popup) {
        showToast('Popup blocked. Allow popups and try again.');
        connectButton.disabled = false;
        connectButton.textContent = 'Connect';
        return;
      }

      const onMessage = async (e) => {
        if (!e?.data) return;
        if (e.data && e.data.type === 'instagram-auth' && e.data.ok) {
          window.removeEventListener('message', onMessage);
          try { popup.close(); } catch (e) {}
          showToast('Instagram connected. Starting lead discovery...');
          // collect current filters and start scraping automatically
          const formData = new FormData(filtersForm);
          const payload = {
            minFollowers: formData.get('minFollowers') || null,
            maxFollowers: formData.get('maxFollowers') || null,
            countries: countriesInput.value || null,
            activity: formData.get('recentActivity') || null,
            niche: formData.get('niche') || null,
            limit: formData.get('leadLimit') || null,
          };
          await startScrapeWithPayload(payload);
        }
      };

      window.addEventListener('message', onMessage);

      // safety: if popup closed without message, re-enable button
      const checkClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkClosed);
          window.removeEventListener('message', onMessage);
          connectButton.disabled = false;
          connectButton.textContent = 'Connect';
        }
      }, 500);
    } catch (err) {
      console.error('connect error', err);
      showToast('Failed to start connect flow (see console)');
      connectButton.disabled = false;
      connectButton.textContent = 'Connect';
    }
  });
}
