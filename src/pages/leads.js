// ================================================
// Leads Page — with real import, add lead, CSV export, search
// ================================================
import { getLeads, updateLead, addLead, addActivity } from '../store.js';
import { enrichLead, scoreLead } from '../ai.js';
import { showToast } from '../utils.js';

let currentFilter = 'all';
let sortKey = 'name';
let sortDir = 1;
let searchQuery = '';

// Public API for global search
export function setSearchQuery(q) {
  searchQuery = q;
}

export function renderLeads(container) {
  const leads = getLeads();

  container.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--sp-6);flex-wrap:wrap;gap:var(--sp-3);">
      <div style="display:flex;gap:var(--sp-3);align-items:center;flex-wrap:wrap;">
        <!-- Status filter tabs -->
        <div class="tab-bar" id="leadFilters">
          <button class="tab ${currentFilter === 'all' ? 'active' : ''}" data-filter="all">All <span style="opacity:0.5;margin-left:4px;">${leads.length}</span></button>
          <button class="tab ${currentFilter === 'new' ? 'active' : ''}" data-filter="new">New</button>
          <button class="tab ${currentFilter === 'enriched' ? 'active' : ''}" data-filter="enriched">Enriched</button>
          <button class="tab ${currentFilter === 'scored' ? 'active' : ''}" data-filter="scored">Scored</button>
          <button class="tab ${currentFilter === 'contacted' ? 'active' : ''}" data-filter="contacted">Contacted</button>
          <button class="tab ${currentFilter === 'qualified' ? 'active' : ''}" data-filter="qualified">Qualified</button>
        </div>
      </div>
      <div style="display:flex;gap:var(--sp-3);">
        <button class="btn btn-secondary" id="exportCSV">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export CSV
        </button>
        <button class="btn btn-primary" id="discoverLeads" style="background:linear-gradient(135deg, #4F8EF7, #2DD4BF);">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          🔍 Discover Leads
        </button>
        <button class="btn btn-secondary" id="importLinkedIn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          Import CSV
        </button>
        <button class="btn btn-secondary" id="addLeadBtn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Lead
        </button>
        <button class="btn btn-primary" id="aiScoreAll">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          AI Score All
        </button>
      </div>
    </div>

    <!-- Progress bar (hidden by default) -->
    <div id="scoreProgress" style="display:none;margin-bottom:var(--sp-5);">
      <div style="display:flex;justify-content:space-between;margin-bottom:var(--sp-2);">
        <span style="font-size:var(--fs-sm);color:var(--text-secondary);">Scoring leads with AI...</span>
        <span id="scoreProgressText" style="font-size:var(--fs-sm);color:var(--accent-blue);">0%</span>
      </div>
      <div class="progress-bar">
        <div class="progress-bar-fill" id="scoreProgressFill" style="width:0%;"></div>
      </div>
    </div>

    <!-- Table -->
    <div class="table-wrapper">
      <table class="data-table" id="leadsTable">
        <thead>
          <tr>
            <th data-sort="name">Name ↕</th>
            <th data-sort="company">Company ↕</th>
            <th data-sort="title">Title ↕</th>
            <th data-sort="industry">Industry</th>
            <th data-sort="score">AI Score ↕</th>
            <th data-sort="status">Status ↕</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody id="leadsTableBody">
        </tbody>
      </table>
    </div>
  `;

  renderTable(container);
  bindEvents(container);

  // If there's an active search query from global search, apply it
  if (searchQuery) {
    renderTable(container);
  }
}

function getFilteredLeads() {
  let leads = getLeads();
  if (currentFilter !== 'all') {
    leads = leads.filter(l => l.status === currentFilter);
  }
  // Apply search filter
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    leads = leads.filter(l =>
      (l.name || '').toLowerCase().includes(q) ||
      (l.company || '').toLowerCase().includes(q) ||
      (l.title || '').toLowerCase().includes(q) ||
      (l.email || '').toLowerCase().includes(q) ||
      (l.industry || '').toLowerCase().includes(q)
    );
  }
  leads.sort((a, b) => {
    let va = a[sortKey], vb = b[sortKey];
    if (va == null) va = sortKey === 'score' ? -1 : '';
    if (vb == null) vb = sortKey === 'score' ? -1 : '';
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * sortDir;
    return String(va).localeCompare(String(vb)) * sortDir;
  });
  return leads;
}

function renderTable(container) {
  const tbody = container.querySelector('#leadsTableBody');
  const leads = getFilteredLeads();

  if (leads.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:var(--sp-10);color:var(--text-muted);">
      <div style="font-size:1.5rem;margin-bottom:var(--sp-2);">🔍</div>
      No leads found${searchQuery ? ` matching "${searchQuery}"` : ''}. Try a different filter or import new leads.
    </td></tr>`;
    return;
  }

  tbody.innerHTML = leads.map((lead, i) => `
    <tr style="animation: fadeIn 0.3s var(--ease-out) ${Math.min(i * 0.03, 0.5)}s both;">
      <td>
        <div style="display:flex;align-items:center;gap:var(--sp-3);">
          <div class="avatar" style="width:32px;height:32px;font-size:var(--fs-xs);">${lead.name.split(' ').map(n => n[0]).join('')}</div>
          <div>
            <div style="font-weight:600;">${lead.name}</div>
            <div style="font-size:var(--fs-xs);color:var(--text-muted);">${lead.email || ''}</div>
          </div>
        </div>
      </td>
      <td>
        <div style="font-weight:500;">${lead.company}</div>
        <div style="font-size:var(--fs-xs);color:var(--text-muted);">${lead.size ? lead.size + ' employees' : ''}</div>
      </td>
      <td>${lead.title}</td>
      <td><span class="badge badge-blue">${lead.industry || '—'}</span></td>
      <td>
        ${lead.score !== null ? `
          <div style="display:flex;align-items:center;gap:var(--sp-2);">
            <strong style="color:${getScoreColor(lead.score)};">${lead.score}</strong>
            <div class="score-bar">
              <div class="score-bar-fill" style="width:${lead.score}%;background:${getScoreColor(lead.score)};"></div>
            </div>
          </div>
        ` : '<span style="color:var(--text-muted);">—</span>'}
      </td>
      <td>${getStatusBadge(lead.status)}</td>
      <td>
        <div style="display:flex;gap:var(--sp-2);">
          ${lead.status === 'new' ? `<button class="btn btn-sm btn-secondary enrich-btn" data-id="${lead.id}" title="AI Enrich">🔍</button>` : ''}
          ${(lead.status === 'enriched' || lead.status === 'new') && lead.score === null ? `<button class="btn btn-sm btn-secondary score-btn" data-id="${lead.id}" title="AI Score">⚡</button>` : ''}
          <button class="btn btn-sm btn-ghost view-btn" data-id="${lead.id}" title="View Details">👁️</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function getScoreColor(score) {
  if (score >= 85) return 'var(--accent-green)';
  if (score >= 70) return 'var(--accent-blue)';
  if (score >= 50) return 'var(--accent-amber)';
  return 'var(--accent-rose)';
}

function getStatusBadge(status) {
  const map = {
    new: '<span class="badge badge-blue">New</span>',
    enriched: '<span class="badge badge-teal">Enriched</span>',
    scored: '<span class="badge badge-violet">Scored</span>',
    contacted: '<span class="badge badge-amber">Contacted</span>',
    qualified: '<span class="badge badge-green">Qualified</span>',
  };
  return map[status] || `<span class="badge badge-blue">${status}</span>`;
}

function bindEvents(container) {
  // Filters
  container.querySelector('#leadFilters').addEventListener('click', (e) => {
    const tab = e.target.closest('.tab');
    if (!tab) return;
    currentFilter = tab.dataset.filter;
    container.querySelectorAll('#leadFilters .tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    renderTable(container);
  });

  // Sort
  container.querySelector('#leadsTable thead').addEventListener('click', (e) => {
    const th = e.target.closest('th[data-sort]');
    if (!th) return;
    const key = th.dataset.sort;
    if (sortKey === key) sortDir *= -1;
    else { sortKey = key; sortDir = 1; }
    renderTable(container);
  });

  // AI Score All
  container.querySelector('#aiScoreAll').addEventListener('click', async () => {
    const unscoredLeads = getLeads().filter(l => l.score === null);
    if (unscoredLeads.length === 0) {
      showToast('All leads already scored!', 'info');
      return;
    }

    const progress = container.querySelector('#scoreProgress');
    const progressFill = container.querySelector('#scoreProgressFill');
    const progressText = container.querySelector('#scoreProgressText');
    progress.style.display = 'block';

    for (let i = 0; i < unscoredLeads.length; i++) {
      const lead = unscoredLeads[i];
      if (lead.status === 'new') {
        const enrichData = await enrichLead(lead);
        updateLead(lead.id, enrichData);
      }
      const result = await scoreLead({ ...lead, ...getLeads().find(l => l.id === lead.id) });
      updateLead(lead.id, { score: result.score, status: 'scored' });

      const pct = Math.round(((i + 1) / unscoredLeads.length) * 100);
      progressFill.style.width = pct + '%';
      progressText.textContent = pct + '%';
      renderTable(container);
    }

    addActivity(`AI scored ${unscoredLeads.length} leads`, 'var(--accent-violet)');
    showToast(`${unscoredLeads.length} leads scored successfully!`, 'success');
    setTimeout(() => { progress.style.display = 'none'; }, 1500);
  });

  // ============================================================
  // Discover Leads (LinkedIn Search)
  // ============================================================
  container.querySelector('#discoverLeads').addEventListener('click', () => {
    showDiscoverPanel(container);
  });

  // ============================================================
  // Import CSV Modal
  // ============================================================
  container.querySelector('#importLinkedIn').addEventListener('click', () => {
    showImportModal(container);
  });

  // ============================================================
  // Add Lead Modal
  // ============================================================
  container.querySelector('#addLeadBtn').addEventListener('click', () => {
    showAddLeadModal(container);
  });

  // ============================================================
  // Export CSV
  // ============================================================
  container.querySelector('#exportCSV').addEventListener('click', () => {
    exportLeadsCSV();
  });

  // Individual enrich/score/view buttons (delegated)
  container.querySelector('#leadsTableBody').addEventListener('click', async (e) => {
    const enrichBtn = e.target.closest('.enrich-btn');
    const scoreBtn = e.target.closest('.score-btn');
    const viewBtn = e.target.closest('.view-btn');

    if (enrichBtn) {
      const id = parseInt(enrichBtn.dataset.id);
      enrichBtn.disabled = true;
      enrichBtn.textContent = '⏳';
      const lead = getLeads().find(l => l.id === id);
      const data = await enrichLead(lead);
      updateLead(id, data);
      addActivity(`Enriched ${lead.name} at ${lead.company}`, 'var(--accent-teal)');
      showToast(`${lead.name} enriched!`, 'success');
      renderTable(container);
    }

    if (scoreBtn) {
      const id = parseInt(scoreBtn.dataset.id);
      scoreBtn.disabled = true;
      scoreBtn.textContent = '⏳';
      const lead = getLeads().find(l => l.id === id);
      const result = await scoreLead(lead);
      updateLead(id, { score: result.score, status: 'scored' });
      addActivity(`${lead.name} scored ${result.score} — ${result.reasons[0]}`, 'var(--accent-violet)');
      showToast(`${lead.name} scored: ${result.score}/100`, 'success');
      renderTable(container);
    }

    if (viewBtn) {
      const id = parseInt(viewBtn.dataset.id);
      showLeadDetail(container, id);
    }
  });
}

// ============================================================
// DISCOVER LEADS PANEL (LinkedIn / API Search)
// ============================================================
async function showDiscoverPanel(container) {
  document.querySelectorAll('.modal-backdrop, .modal').forEach(el => el.remove());

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.style.width = '760px';
  modal.innerHTML = `
    <div class="modal-header">
      <div style="display:flex;align-items:center;gap:var(--sp-3);">
        <h2>🔍 Discover Leads</h2>
        <span id="modeBadge" class="badge badge-blue" style="font-size:10px;">Loading...</span>
      </div>
      <button class="btn btn-icon btn-ghost close-modal" style="font-size:1.2rem;">✕</button>
    </div>
    <div class="modal-body">
      <div class="form-row" style="margin-bottom:var(--sp-4);">
        <div class="form-group">
          <label class="form-label">🏢 Company or Industry</label>
          <input class="input" id="discoverQuery" placeholder="e.g. Stripe, Fintech, AI/ML..." value="" autofocus />
        </div>
        <div class="form-group">
          <label class="form-label">💼 Job Title</label>
          <input class="input" id="discoverTitle" placeholder="e.g. VP Sales, Head of Growth..." />
        </div>
      </div>
      <div class="form-row" style="margin-bottom:var(--sp-5);">
        <div class="form-group">
          <label class="form-label">🏭 Industry Filter</label>
          <select class="select" id="discoverIndustry">
            <option value="">All Industries</option>
            <option value="Fintech">Fintech</option>
            <option value="AI/ML">AI/ML</option>
            <option value="SaaS">SaaS</option>
            <option value="DevTools">DevTools</option>
            <option value="Data">Data</option>
            <option value="Security">Security</option>
            <option value="Productivity">Productivity</option>
            <option value="Design">Design</option>
            <option value="Database">Database</option>
          </select>
        </div>
        <div class="form-group" style="display:flex;align-items:flex-end;">
          <button class="btn btn-primary" id="discoverSearch" style="width:100%;background:linear-gradient(135deg, #4F8EF7, #2DD4BF);">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            Search LinkedIn
          </button>
        </div>
      </div>

      <div id="discoverResults" style="min-height:120px;">
        <div style="text-align:center;padding:var(--sp-8);color:var(--text-muted);">
          <div style="font-size:2rem;margin-bottom:var(--sp-2);">🌐</div>
          <div>Enter a company name, industry, or job title and click Search</div>
          <div style="font-size:var(--fs-xs);margin-top:var(--sp-2);">The system will search LinkedIn for matching prospects</div>
        </div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary close-modal">Cancel</button>
      <button class="btn btn-primary" id="discoverImport" disabled>Import Selected (0)</button>
    </div>
  `;

  document.body.appendChild(backdrop);
  document.body.appendChild(modal);

  let discoveredLeads = [];
  let selectedIds = new Set();

  // Check API mode
  try {
    const configRes = await fetch('/api/config');
    const config = await configRes.json();
    const badge = modal.querySelector('#modeBadge');
    if (config.mode === 'live') {
      badge.textContent = '🟢 Live Mode (Proxycurl)';
      badge.className = 'badge badge-green';
    } else {
      badge.textContent = '🟡 Demo Mode (Add Proxycurl Key)';
      badge.className = 'badge badge-amber';
    }
  } catch (e) {
    const badge = modal.querySelector('#modeBadge');
    badge.textContent = '🔴 Server Offline';
    badge.className = 'badge badge-rose';
  }

  // Search handler
  modal.querySelector('#discoverSearch').addEventListener('click', async () => {
    const query = modal.querySelector('#discoverQuery').value.trim();
    const title = modal.querySelector('#discoverTitle').value.trim();
    const industry = modal.querySelector('#discoverIndustry').value;
    const resultsDiv = modal.querySelector('#discoverResults');
    const searchBtn = modal.querySelector('#discoverSearch');

    searchBtn.disabled = true;
    searchBtn.innerHTML = '<span class="spinner" style="width:16px;height:16px;border-width:2px;"></span> Searching...';

    resultsDiv.innerHTML = `
      <div style="text-align:center;padding:var(--sp-8);">
        <div class="spinner" style="margin:0 auto var(--sp-3);width:32px;height:32px;border:3px solid var(--border-color);border-top-color:var(--accent-blue);border-radius:50%;animation:spin 0.8s linear infinite;"></div>
        <div style="color:var(--text-secondary);font-size:var(--fs-sm);">Searching LinkedIn for matching prospects...</div>
      </div>
    `;

    try {
      const params = new URLSearchParams();
      if (query) params.set('query', query);
      if (title) params.set('title', title);
      if (industry) params.set('industry', industry);
      params.set('count', '10');

      const res = await fetch(`/api/search-leads?${params}`);
      const data = await res.json();
      discoveredLeads = data.leads || [];
      selectedIds = new Set(discoveredLeads.map((_, i) => i)); // Select all by default

      renderDiscoverResults(modal, discoveredLeads, selectedIds, data.mode);
    } catch (err) {
      resultsDiv.innerHTML = `
        <div style="text-align:center;padding:var(--sp-8);color:var(--accent-rose);">
          <div style="font-size:1.5rem;margin-bottom:var(--sp-2);">⚠️</div>
          <div>Failed to connect to the backend server.</div>
          <div style="font-size:var(--fs-xs);color:var(--text-muted);margin-top:var(--sp-2);">
            Make sure the backend is running: <code>node server.js</code>
          </div>
        </div>
      `;
    }

    searchBtn.disabled = false;
    searchBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg> Search LinkedIn';
  });

  // Toggle selection
  modal.addEventListener('change', (e) => {
    const cb = e.target.closest('.discover-cb');
    if (!cb) return;
    const idx = parseInt(cb.dataset.idx);
    if (cb.checked) selectedIds.add(idx);
    else selectedIds.delete(idx);
    updateImportBtn(modal, selectedIds);
  });

  // Select all toggle
  modal.addEventListener('click', (e) => {
    if (e.target.id === 'selectAllDiscover') {
      const allChecked = selectedIds.size === discoveredLeads.length;
      if (allChecked) {
        selectedIds.clear();
      } else {
        discoveredLeads.forEach((_, i) => selectedIds.add(i));
      }
      modal.querySelectorAll('.discover-cb').forEach((cb, i) => {
        cb.checked = selectedIds.has(i);
      });
      updateImportBtn(modal, selectedIds);
    }
  });

  // Import selected
  modal.querySelector('#discoverImport').addEventListener('click', async () => {
    if (selectedIds.size === 0) return;

    const toImport = [...selectedIds].map(i => discoveredLeads[i]).filter(Boolean);
    closeModal();

    showToast(`Importing ${toImport.length} leads from LinkedIn...`, 'info');

    for (const lead of toImport) {
      await new Promise(r => setTimeout(r, 150));
      addLead({
        name: lead.name,
        company: lead.company,
        title: lead.title,
        email: lead.email || '',
        linkedin: lead.linkedin || '',
        industry: lead.industry || '',
        size: lead.size || '',
        funding: lead.funding || '',
        techStack: lead.techStack || '',
        status: 'new',
        score: null,
        stage: 'new',
      });
    }

    addActivity(`Discovered and imported ${toImport.length} leads from LinkedIn`, 'var(--accent-teal)');
    showToast(`${toImport.length} leads imported and ready for scoring! 🎉`, 'success');
    renderLeads(container);

    // Auto-enrich imported leads
    const allLeads = getLeads();
    const newLeads = allLeads.filter(l => l.status === 'new').slice(-toImport.length);
    for (const lead of newLeads) {
      const enrichData = await enrichLead(lead);
      updateLead(lead.id, enrichData);
    }
    renderTable(container);
  });

  function closeModal() {
    backdrop.remove();
    modal.remove();
  }

  modal.querySelectorAll('.close-modal').forEach(btn => btn.addEventListener('click', closeModal));
  backdrop.addEventListener('click', closeModal);

  // Allow Enter key to trigger search
  modal.querySelectorAll('#discoverQuery, #discoverTitle').forEach(input => {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') modal.querySelector('#discoverSearch').click();
    });
  });
}

function renderDiscoverResults(modal, leads, selectedIds, mode) {
  const resultsDiv = modal.querySelector('#discoverResults');

  if (leads.length === 0) {
    resultsDiv.innerHTML = `
      <div style="text-align:center;padding:var(--sp-6);color:var(--text-muted);">
        <div style="font-size:1.5rem;margin-bottom:var(--sp-2);">🤷</div>
        No leads found. Try different search terms.
      </div>
    `;
    return;
  }

  resultsDiv.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--sp-3);">
      <div style="font-size:var(--fs-sm);color:var(--text-secondary);">
        Found <strong>${leads.length}</strong> leads
        ${mode === 'demo' ? '<span class="badge badge-amber" style="font-size:10px;margin-left:8px;">Demo Data</span>' : '<span class="badge badge-green" style="font-size:10px;margin-left:8px;">LinkedIn</span>'}
      </div>
      <button class="btn btn-sm btn-ghost" id="selectAllDiscover">Select/Deselect All</button>
    </div>
    <div style="max-height:300px;overflow-y:auto;border:1px solid var(--border-color);border-radius:var(--radius-md);">
      ${leads.map((lead, i) => `
        <div style="display:flex;align-items:center;gap:var(--sp-3);padding:var(--sp-3) var(--sp-4);border-bottom:1px solid var(--border-color);animation:fadeIn 0.3s var(--ease-out) ${Math.min(i * 0.05, 0.5)}s both;">
          <input type="checkbox" class="discover-cb" data-idx="${i}" ${selectedIds.has(i) ? 'checked' : ''} style="accent-color:var(--accent-blue);" />
          <div class="avatar" style="width:30px;height:30px;font-size:10px;">${lead.name.split(' ').map(n => n[0]).join('')}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-size:var(--fs-sm);font-weight:600;">${lead.name}</div>
            <div style="font-size:var(--fs-xs);color:var(--text-muted);">${lead.title} at ${lead.company}</div>
          </div>
          <div style="text-align:right;">
            <span class="badge badge-blue" style="font-size:10px;">${lead.industry || '—'}</span>
            ${lead.location ? `<div style="font-size:10px;color:var(--text-muted);margin-top:2px;">📍 ${lead.location}</div>` : ''}
          </div>
        </div>
      `).join('')}
    </div>
  `;

  updateImportBtn(modal, selectedIds);
}

function updateImportBtn(modal, selectedIds) {
  const btn = modal.querySelector('#discoverImport');
  if (!btn) return;
  btn.disabled = selectedIds.size === 0;
  btn.textContent = `Import Selected (${selectedIds.size})`;
}

// ============================================================
// IMPORT MODAL
// ============================================================
function showImportModal(container) {
  // Remove any existing modal
  document.querySelectorAll('.modal-backdrop, .modal').forEach(el => el.remove());

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-header">
      <h2>📥 Import Leads</h2>
      <button class="btn btn-icon btn-ghost close-modal" style="font-size:1.2rem;">✕</button>
    </div>
    <div class="modal-body">
      <div class="import-tabs" id="importTabs">
        <button class="import-tab active" data-tab="csv">📋 Paste CSV</button>
        <button class="import-tab" data-tab="manual">✏️ Manual Entry</button>
        <button class="import-tab" data-tab="sample">🎯 Sample Data</button>
      </div>
      <div id="importContent"></div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary close-modal">Cancel</button>
      <button class="btn btn-primary" id="importSubmit" disabled>Import Leads</button>
    </div>
  `;

  document.body.appendChild(backdrop);
  document.body.appendChild(modal);

  let activeTab = 'csv';
  let parsedLeads = [];

  function renderTabContent(tab) {
    const content = modal.querySelector('#importContent');
    const submitBtn = modal.querySelector('#importSubmit');

    if (tab === 'csv') {
      content.innerHTML = `
        <div style="margin-bottom:var(--sp-3);">
          <div class="form-label" style="margin-bottom:var(--sp-2);">Paste CSV or tab-separated data</div>
          <div style="font-size:var(--fs-xs);color:var(--text-muted);margin-bottom:var(--sp-3);">
            Format: <strong>Name, Company, Title, Email, LinkedIn URL</strong> (one lead per line)
          </div>
        </div>
        <textarea class="csv-paste-area" id="csvInput" placeholder="John Smith, Acme Corp, VP Sales, john@acme.com, linkedin.com/in/johnsmith
Jane Wilson, TechCo, CTO, jane@techco.io, linkedin.com/in/janewilson
Mike Johnson, StartupXYZ, Head of Growth, mike@startup.xyz, linkedin.com/in/mikej"></textarea>
        <div id="csvPreview" style="margin-top:var(--sp-4);"></div>
      `;
      submitBtn.textContent = 'Import Leads';
      submitBtn.disabled = true;

      const csvInput = modal.querySelector('#csvInput');
      csvInput.addEventListener('input', () => {
        parsedLeads = parseCSV(csvInput.value);
        const preview = modal.querySelector('#csvPreview');
        if (parsedLeads.length > 0) {
          submitBtn.disabled = false;
          preview.innerHTML = `
            <div style="font-size:var(--fs-sm);color:var(--accent-green);font-weight:600;margin-bottom:var(--sp-2);">
              ✅ ${parsedLeads.length} lead${parsedLeads.length > 1 ? 's' : ''} detected
            </div>
            <div style="max-height:120px;overflow-y:auto;">
              ${parsedLeads.slice(0, 5).map(l => `
                <div style="font-size:var(--fs-xs);color:var(--text-secondary);padding:4px 0;border-bottom:1px solid var(--border-color);">
                  <strong>${l.name}</strong> — ${l.company} · ${l.title}
                </div>
              `).join('')}
              ${parsedLeads.length > 5 ? `<div style="font-size:var(--fs-xs);color:var(--text-muted);padding:4px 0;">...and ${parsedLeads.length - 5} more</div>` : ''}
            </div>
          `;
        } else {
          submitBtn.disabled = true;
          preview.innerHTML = csvInput.value.trim() ? `<div style="font-size:var(--fs-sm);color:var(--accent-amber);">⚠️ Could not parse any leads. Check the format above.</div>` : '';
        }
      });

    } else if (tab === 'manual') {
      content.innerHTML = `
        <div class="form-row" style="margin-bottom:var(--sp-4);">
          <div class="form-group">
            <label class="form-label">Full Name *</label>
            <input class="input" id="manualName" placeholder="Jane Smith" />
          </div>
          <div class="form-group">
            <label class="form-label">Company *</label>
            <input class="input" id="manualCompany" placeholder="Acme Corp" />
          </div>
        </div>
        <div class="form-row" style="margin-bottom:var(--sp-4);">
          <div class="form-group">
            <label class="form-label">Job Title *</label>
            <input class="input" id="manualTitle" placeholder="VP of Sales" />
          </div>
          <div class="form-group">
            <label class="form-label">Email</label>
            <input class="input" id="manualEmail" placeholder="jane@acme.com" type="email" />
          </div>
        </div>
        <div class="form-row" style="margin-bottom:var(--sp-4);">
          <div class="form-group">
            <label class="form-label">LinkedIn URL</label>
            <input class="input" id="manualLinkedIn" placeholder="linkedin.com/in/janesmith" />
          </div>
          <div class="form-group">
            <label class="form-label">Industry</label>
            <input class="input" id="manualIndustry" placeholder="SaaS" />
          </div>
        </div>
      `;
      submitBtn.textContent = 'Add Lead';
      submitBtn.disabled = false;

      parsedLeads = []; // Will be built from form on submit

    } else if (tab === 'sample') {
      const sampleLeads = getSampleLeads();
      parsedLeads = sampleLeads;
      content.innerHTML = `
        <div style="font-size:var(--fs-sm);color:var(--text-secondary);margin-bottom:var(--sp-4);">
          Import pre-built sample leads for demo purposes. These leads represent real companies and roles.
        </div>
        <div style="max-height:220px;overflow-y:auto;border:1px solid var(--border-color);border-radius:var(--radius-md);padding:var(--sp-3);">
          ${sampleLeads.map(l => `
            <div style="display:flex;align-items:center;gap:var(--sp-3);padding:var(--sp-2) 0;border-bottom:1px solid var(--border-color);">
              <div class="avatar" style="width:28px;height:28px;font-size:10px;">${l.name.split(' ').map(n => n[0]).join('')}</div>
              <div style="flex:1;">
                <div style="font-size:var(--fs-sm);font-weight:600;">${l.name}</div>
                <div style="font-size:var(--fs-xs);color:var(--text-muted);">${l.company} · ${l.title}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
      submitBtn.textContent = `Import ${sampleLeads.length} Sample Leads`;
      submitBtn.disabled = false;
    }
  }

  // Tab switching
  modal.querySelector('#importTabs').addEventListener('click', (e) => {
    const tab = e.target.closest('.import-tab');
    if (!tab) return;
    activeTab = tab.dataset.tab;
    modal.querySelectorAll('.import-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    renderTabContent(activeTab);
  });

  // Submit
  modal.querySelector('#importSubmit').addEventListener('click', async () => {
    if (activeTab === 'manual') {
      const name = modal.querySelector('#manualName').value.trim();
      const company = modal.querySelector('#manualCompany').value.trim();
      const title = modal.querySelector('#manualTitle').value.trim();
      const email = modal.querySelector('#manualEmail').value.trim();
      const linkedin = modal.querySelector('#manualLinkedIn').value.trim();
      const industry = modal.querySelector('#manualIndustry').value.trim();

      if (!name || !company || !title) {
        showToast('Please fill in Name, Company, and Title', 'error');
        return;
      }

      parsedLeads = [{
        name, company, title, email,
        linkedin: linkedin || '',
        industry: industry || '',
        status: 'new', score: null, stage: 'new'
      }];
    }

    if (parsedLeads.length === 0) {
      showToast('No leads to import', 'error');
      return;
    }

    // Close modal
    closeModal();

    // Import leads one by one with a small delay for effect
    showToast(`Importing ${parsedLeads.length} lead${parsedLeads.length > 1 ? 's' : ''}...`, 'info');

    for (const lead of parsedLeads) {
      await new Promise(r => setTimeout(r, 200));
      addLead(lead);
    }

    addActivity(`Imported ${parsedLeads.length} leads via ${activeTab === 'csv' ? 'CSV paste' : activeTab === 'manual' ? 'manual entry' : 'sample import'}`, 'var(--accent-teal)');
    showToast(`${parsedLeads.length} lead${parsedLeads.length > 1 ? 's' : ''} imported successfully!`, 'success');
    renderTable(container);

    // Auto-enrich new leads
    const newLeadIds = getLeads().filter(l => l.status === 'new').slice(-parsedLeads.length);
    for (const lead of newLeadIds) {
      const enrichData = await enrichLead(lead);
      updateLead(lead.id, enrichData);
    }
    renderTable(container);
    showToast('Lead enrichment complete!', 'success');
  });

  function closeModal() {
    backdrop.remove();
    modal.remove();
  }

  modal.querySelectorAll('.close-modal').forEach(btn => btn.addEventListener('click', closeModal));
  backdrop.addEventListener('click', closeModal);

  // Render initial tab
  renderTabContent('csv');
}

// ============================================================
// ADD LEAD MODAL (shortcut to manual entry)
// ============================================================
function showAddLeadModal(container) {
  // Remove any existing modal
  document.querySelectorAll('.modal-backdrop, .modal').forEach(el => el.remove());

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal-header">
      <h2>➕ Add New Lead</h2>
      <button class="btn btn-icon btn-ghost close-modal" style="font-size:1.2rem;">✕</button>
    </div>
    <div class="modal-body">
      <div class="form-row" style="margin-bottom:var(--sp-4);">
        <div class="form-group">
          <label class="form-label">Full Name *</label>
          <input class="input" id="addName" placeholder="Jane Smith" />
        </div>
        <div class="form-group">
          <label class="form-label">Company *</label>
          <input class="input" id="addCompany" placeholder="Acme Corp" />
        </div>
      </div>
      <div class="form-row" style="margin-bottom:var(--sp-4);">
        <div class="form-group">
          <label class="form-label">Job Title *</label>
          <input class="input" id="addTitle" placeholder="VP of Sales" />
        </div>
        <div class="form-group">
          <label class="form-label">Email</label>
          <input class="input" id="addEmail" placeholder="jane@acme.com" type="email" />
        </div>
      </div>
      <div class="form-row" style="margin-bottom:var(--sp-4);">
        <div class="form-group">
          <label class="form-label">LinkedIn URL</label>
          <input class="input" id="addLinkedIn" placeholder="linkedin.com/in/janesmith" />
        </div>
        <div class="form-group">
          <label class="form-label">Industry</label>
          <select class="select" id="addIndustry">
            <option value="">Select industry...</option>
            <option value="SaaS">SaaS</option>
            <option value="Fintech">Fintech</option>
            <option value="AI/ML">AI/ML</option>
            <option value="DevTools">DevTools</option>
            <option value="Security">Security</option>
            <option value="Data">Data</option>
            <option value="E-commerce">E-commerce</option>
            <option value="HealthTech">HealthTech</option>
            <option value="Productivity">Productivity</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Company Size</label>
          <input class="input" id="addSize" placeholder="e.g. 500+" />
        </div>
        <div class="form-group">
          <label class="form-label">Funding</label>
          <input class="input" id="addFunding" placeholder="e.g. $50M" />
        </div>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary close-modal">Cancel</button>
      <button class="btn btn-primary" id="addLeadSubmit">Add Lead</button>
    </div>
  `;

  document.body.appendChild(backdrop);
  document.body.appendChild(modal);

  function closeModal() {
    backdrop.remove();
    modal.remove();
  }

  modal.querySelector('#addLeadSubmit').addEventListener('click', async () => {
    const name = modal.querySelector('#addName').value.trim();
    const company = modal.querySelector('#addCompany').value.trim();
    const title = modal.querySelector('#addTitle').value.trim();
    const email = modal.querySelector('#addEmail').value.trim();
    const linkedin = modal.querySelector('#addLinkedIn').value.trim();
    const industry = modal.querySelector('#addIndustry').value;
    const size = modal.querySelector('#addSize').value.trim();
    const funding = modal.querySelector('#addFunding').value.trim();

    if (!name || !company || !title) {
      showToast('Please fill in Name, Company, and Title', 'error');
      return;
    }

    const lead = {
      name, company, title, email,
      linkedin: linkedin || '',
      industry: industry || '',
      size: size || '',
      funding: funding || '',
      status: 'new', score: null, stage: 'new'
    };

    addLead(lead);
    addActivity(`Added ${name} from ${company} manually`, 'var(--accent-teal)');
    showToast(`${name} added as a new lead!`, 'success');
    closeModal();
    renderTable(container);

    // Auto-enrich
    const newLead = getLeads().find(l => l.name === name && l.company === company);
    if (newLead && newLead.status === 'new') {
      const enrichData = await enrichLead(newLead);
      updateLead(newLead.id, enrichData);
      renderTable(container);
    }
  });

  modal.querySelectorAll('.close-modal').forEach(btn => btn.addEventListener('click', closeModal));
  backdrop.addEventListener('click', closeModal);
}

// ============================================================
// CSV PARSING
// ============================================================
function parseCSV(text) {
  const lines = text.trim().split('\n').filter(l => l.trim());
  const leads = [];

  for (const line of lines) {
    // Support comma, tab, or pipe separation
    let parts;
    if (line.includes('\t')) {
      parts = line.split('\t').map(s => s.trim());
    } else if (line.includes('|')) {
      parts = line.split('|').map(s => s.trim());
    } else {
      parts = line.split(',').map(s => s.trim());
    }

    // Skip header rows
    if (parts[0] && /^(name|first|full)/i.test(parts[0])) continue;

    // Need at least name and company
    if (parts.length >= 2 && parts[0] && parts[1]) {
      leads.push({
        name: parts[0],
        company: parts[1],
        title: parts[2] || 'Unknown',
        email: parts[3] || '',
        linkedin: parts[4] || '',
        industry: parts[5] || '',
        status: 'new',
        score: null,
        stage: 'new'
      });
    }
  }
  return leads;
}

// ============================================================
// SAMPLE LEADS
// ============================================================
function getSampleLeads() {
  return [
    { name: 'Sam Wilson',    company: 'Raycast',     title: 'Head of Growth',   email: 'sam@raycast.com',    linkedin: 'linkedin.com/in/samw',   status: 'new', score: null, stage: 'new' },
    { name: 'Kate Morgan',   company: 'Railway',     title: 'VP Engineering',   email: 'kate@railway.app',   linkedin: 'linkedin.com/in/katem',  status: 'new', score: null, stage: 'new' },
    { name: 'Leo Tanaka',    company: 'Resend',      title: 'CEO',              email: 'leo@resend.com',     linkedin: 'linkedin.com/in/leot',   status: 'new', score: null, stage: 'new' },
    { name: 'Mia Hernandez', company: 'Trigger.dev', title: 'CTO',              email: 'mia@trigger.dev',    linkedin: 'linkedin.com/in/miah',   status: 'new', score: null, stage: 'new' },
    { name: 'Owen Clarke',   company: 'Cal.com',     title: 'VP Sales',         email: 'owen@cal.com',       linkedin: 'linkedin.com/in/owenc',  status: 'new', score: null, stage: 'new' },
    { name: 'Nina Zhao',     company: 'Tinybird',    title: 'Head of BD',       email: 'nina@tinybird.co',   linkedin: 'linkedin.com/in/ninaz',  status: 'new', score: null, stage: 'new' },
  ];
}

// ============================================================
// CSV EXPORT
// ============================================================
function exportLeadsCSV() {
  const leads = getLeads();
  if (leads.length === 0) {
    showToast('No leads to export', 'error');
    return;
  }

  const headers = ['Name', 'Company', 'Title', 'Email', 'LinkedIn', 'Industry', 'Company Size', 'Funding', 'Tech Stack', 'AI Score', 'Status', 'Stage'];
  const rows = leads.map(l => [
    l.name, l.company, l.title, l.email || '', l.linkedin || '',
    l.industry || '', l.size || '', l.funding || '', l.techStack || '',
    l.score ?? '', l.status, l.stage
  ]);

  const csv = [
    headers.join(','),
    ...rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  downloadFile(csv, 'salesflow_leads.csv', 'text/csv');
  showToast(`Exported ${leads.length} leads to CSV!`, 'success');
  addActivity('Exported leads to CSV', 'var(--accent-blue)');
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ============================================================
// LEAD DETAIL PANEL
// ============================================================
function showLeadDetail(container, leadId) {
  const lead = getLeads().find(l => l.id === leadId);
  if (!lead) return;

  const existing = container.querySelector('.lead-detail-panel');
  if (existing) existing.remove();

  const panel = document.createElement('div');
  panel.className = 'lead-detail-panel';
  panel.style.cssText = `
    position: fixed; top: 0; right: 0; bottom: 0; width: 420px;
    background: var(--bg-secondary); border-left: 1px solid var(--border-color);
    z-index: 200; padding: var(--sp-8); overflow-y: auto;
    animation: slideIn 0.3s var(--ease-out);
    box-shadow: -10px 0 40px rgba(0,0,0,0.3);
  `;
  panel.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--sp-8);">
      <h2 style="font-size:var(--fs-xl);font-weight:700;">Lead Details</h2>
      <button class="btn btn-icon btn-ghost close-panel" style="font-size:1.2rem;">✕</button>
    </div>
    <div style="display:flex;align-items:center;gap:var(--sp-4);margin-bottom:var(--sp-6);">
      <div class="avatar" style="width:48px;height:48px;font-size:var(--fs-base);">${lead.name.split(' ').map(n => n[0]).join('')}</div>
      <div>
        <div style="font-size:var(--fs-lg);font-weight:700;">${lead.name}</div>
        <div style="color:var(--text-muted);font-size:var(--fs-sm);">${lead.title} at ${lead.company}</div>
      </div>
    </div>

    ${lead.score !== null ? `
      <div class="card" style="margin-bottom:var(--sp-5);background:var(--bg-card);">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <span style="font-size:var(--fs-sm);color:var(--text-muted);">AI Score</span>
          <span style="font-size:var(--fs-2xl);font-weight:800;color:${getScoreColor(lead.score)};">${lead.score}</span>
        </div>
        <div class="progress-bar" style="margin-top:var(--sp-3);">
          <div class="progress-bar-fill" style="width:${lead.score}%;background:${getScoreColor(lead.score)};"></div>
        </div>
      </div>
    ` : ''}

    <div class="card" style="background:var(--bg-card);">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-4);">
        <div><div style="font-size:var(--fs-xs);color:var(--text-muted);margin-bottom:2px;">Email</div><div style="font-size:var(--fs-sm);">${lead.email || '—'}</div></div>
        <div><div style="font-size:var(--fs-xs);color:var(--text-muted);margin-bottom:2px;">LinkedIn</div><div style="font-size:var(--fs-sm);">${lead.linkedin || '—'}</div></div>
        <div><div style="font-size:var(--fs-xs);color:var(--text-muted);margin-bottom:2px;">Industry</div><div style="font-size:var(--fs-sm);">${lead.industry || '—'}</div></div>
        <div><div style="font-size:var(--fs-xs);color:var(--text-muted);margin-bottom:2px;">Company Size</div><div style="font-size:var(--fs-sm);">${lead.size || '—'}</div></div>
        <div><div style="font-size:var(--fs-xs);color:var(--text-muted);margin-bottom:2px;">Funding</div><div style="font-size:var(--fs-sm);">${lead.funding || '—'}</div></div>
        <div><div style="font-size:var(--fs-xs);color:var(--text-muted);margin-bottom:2px;">Tech Stack</div><div style="font-size:var(--fs-sm);">${lead.techStack || '—'}</div></div>
        <div><div style="font-size:var(--fs-xs);color:var(--text-muted);margin-bottom:2px;">Status</div><div style="font-size:var(--fs-sm);">${getStatusBadge(lead.status)}</div></div>
        <div><div style="font-size:var(--fs-xs);color:var(--text-muted);margin-bottom:2px;">Stage</div><div style="font-size:var(--fs-sm);">${lead.stage || 'new'}</div></div>
      </div>
    </div>
  `;

  container.appendChild(panel);

  const backdrop = document.createElement('div');
  backdrop.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.4);z-index:199;';
  container.appendChild(backdrop);

  const close = () => {
    panel.style.animation = 'none';
    panel.style.opacity = '0';
    panel.style.transform = 'translateX(20px)';
    panel.style.transition = 'all 0.2s var(--ease-out)';
    backdrop.style.opacity = '0';
    backdrop.style.transition = 'opacity 0.2s';
    setTimeout(() => { panel.remove(); backdrop.remove(); }, 200);
  };

  panel.querySelector('.close-panel').addEventListener('click', close);
  backdrop.addEventListener('click', close);
}
