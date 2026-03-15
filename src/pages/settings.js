// ================================================
// Settings Page — with API key management
// ================================================
import { getState, setState, addActivity } from '../store.js';
import { showToast } from '../utils.js';

export function renderSettings(container) {
  const state = getState();
  const settings = state.settings || {};

  container.innerHTML = `
    <!-- Connection Status -->
    <div id="connectionStatus" class="connection-status demo" style="margin-bottom:var(--sp-6);">
      <span class="spinner" style="width:14px;height:14px;border-width:2px;"></span>
      Checking connection...
    </div>

    <div class="grid-2">
      <!-- API Configuration -->
      <div class="card" style="animation: slideUp 0.3s var(--ease-out) 0s both;">
        <div class="card-header">
          <h3>🔑 API Configuration</h3>
        </div>
        <div style="padding:var(--sp-5);">
          <div class="form-group">
            <label class="form-label">Proxycurl API Key (for LinkedIn scraping)</label>
            <div style="font-size:var(--fs-xs);color:var(--text-muted);margin-bottom:var(--sp-2);">
              Required for live data discovery. Proxycurl provides 10 free credits to start. Get a key at <a href="https://proxycurl.com" target="_blank" style="color:var(--accent-blue);">proxycurl.com</a>
            </div>
            <div style="display:flex;gap:var(--sp-2);">
              <input class="input" type="password" id="proxycurlApiKey" value="${settings.linkedinApiKey || ''}" placeholder="Enter your Proxycurl API key..." style="flex:1;" />
              <button class="btn btn-secondary" id="testConnection" style="white-space:nowrap;">
                🔌 Test
              </button>
            </div>
            <div id="testResult" style="margin-top:var(--sp-2);font-size:var(--fs-xs);"></div>
          </div>

          <div class="form-group" style="margin-top:var(--sp-4);">
            <label class="form-label">OpenAI API Key</label>
            <input class="input" type="password" id="openaiKey" value="${settings.openaiKey || ''}" placeholder="sk-..." />
            <div style="font-size:var(--fs-xs);color:var(--text-muted);margin-top:var(--sp-1);">Optional — for AI-powered message generation</div>
          </div>

          <div class="form-group" style="margin-top:var(--sp-4);">
            <label class="form-label">CRM Webhook URL</label>
            <input class="input" id="crmWebhook" value="${settings.crmWebhook || ''}" placeholder="https://hooks.zapier.com/..." />
            <div style="font-size:var(--fs-xs);color:var(--text-muted);margin-top:var(--sp-1);">For automated CRM push (Zapier, Make, etc.)</div>
          </div>
        </div>
      </div>

      <!-- Automation Settings -->
      <div class="card" style="animation: slideUp 0.3s var(--ease-out) 0.05s both;">
        <div class="card-header">
          <h3>⚙️ Automation</h3>
        </div>
        <div style="padding:var(--sp-5);">
          <div class="toggle-group">
            <div style="display:flex;justify-content:space-between;align-items:center;padding:var(--sp-3) 0;border-bottom:1px solid var(--border-color);">
              <div>
                <div style="font-weight:500;">Auto-Enrich New Leads</div>
                <div style="font-size:var(--fs-xs);color:var(--text-muted);">Automatically enrich leads on import</div>
              </div>
              <label class="switch">
                <input type="checkbox" id="autoEnrich" ${settings.autoEnrich ? 'checked' : ''} />
                <span class="switch-slider"></span>
              </label>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding:var(--sp-3) 0;border-bottom:1px solid var(--border-color);">
              <div>
                <div style="font-weight:500;">Auto-Score Leads</div>
                <div style="font-size:var(--fs-xs);color:var(--text-muted);">Score leads automatically after enrichment</div>
              </div>
              <label class="switch">
                <input type="checkbox" id="autoScore" ${settings.autoScore ? 'checked' : ''} />
                <span class="switch-slider"></span>
              </label>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;padding:var(--sp-3) 0;">
              <div>
                <div style="font-weight:500;">Auto-Discover on Login</div>
                <div style="font-size:var(--fs-xs);color:var(--text-muted);">Run discovery search on app start</div>
              </div>
              <label class="switch">
                <input type="checkbox" id="autoDiscover" ${settings.autoDiscover ? 'checked' : ''} />
                <span class="switch-slider"></span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Team & Data Management -->
    <div class="grid-2" style="margin-top:var(--sp-6);">
      <div class="card" style="animation: slideUp 0.3s var(--ease-out) 0.1s both;">
        <div class="card-header">
          <h3>👥 Team Members</h3>
        </div>
        <div style="padding:var(--sp-5);">
          <div id="teamList">
            ${(settings.team || ['Jane Doe']).map((m, i) => `
              <div style="display:flex;justify-content:space-between;align-items:center;padding:var(--sp-2) 0;border-bottom:1px solid var(--border-color);">
                <div style="display:flex;align-items:center;gap:var(--sp-3);">
                  <div class="avatar" style="width:28px;height:28px;font-size:10px;">${m.split(' ').map(n => n[0]).join('')}</div>
                  <span>${m}</span>
                </div>
                <button class="btn btn-sm btn-ghost remove-member" data-idx="${i}">✕</button>
              </div>
            `).join('')}
          </div>
          <div style="display:flex;gap:var(--sp-2);margin-top:var(--sp-3);">
            <input class="input" id="newMember" placeholder="Add team member..." style="flex:1;" />
            <button class="btn btn-secondary" id="addMember">Add</button>
          </div>
        </div>
      </div>

      <div class="card" style="animation: slideUp 0.3s var(--ease-out) 0.15s both;">
        <div class="card-header">
          <h3>🗃️ Data Management</h3>
        </div>
        <div style="padding:var(--sp-5);">
          <button class="btn btn-secondary" id="saveSettings" style="width:100%;margin-bottom:var(--sp-3);">
            💾 Save All Settings
          </button>
          <button class="btn btn-secondary" id="resetData" style="width:100%;color:var(--accent-rose);border-color:var(--accent-rose);">
            🔄 Reset All Data
          </button>
          <div style="font-size:var(--fs-xs);color:var(--text-muted);margin-top:var(--sp-3);">
            Resetting will clear all leads, activities, and settings from localStorage.
          </div>
        </div>
      </div>
    </div>
  `;

  // Check connection status
  checkConnectionStatus(container);

  // Test Connection
  container.querySelector('#testConnection').addEventListener('click', async () => {
    const key = container.querySelector('#proxycurlApiKey').value.trim();
    const testResult = container.querySelector('#testResult');
    const testBtn = container.querySelector('#testConnection');

    testBtn.disabled = true;
    testBtn.innerHTML = '<span class="spinner" style="width:12px;height:12px;border-width:2px;"></span>';

    try {
      // First, set the key on the server
      if (key) {
        await fetch('/api/set-key', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key }),
        });
      }

      // Then test the connection
      const res = await fetch('/api/test-connection');
      const data = await res.json();

      if (data.success) {
        testResult.innerHTML = `<span style="color:var(--accent-green);">✅ ${data.message}</span>`;
      } else {
        testResult.innerHTML = `<span style="color:var(--accent-amber);">⚠️ ${data.message}</span>`;
      }

      checkConnectionStatus(container);
    } catch (err) {
      testResult.innerHTML = `<span style="color:var(--accent-rose);">❌ Backend server not running. Start with: node server.js</span>`;
    }

    testBtn.disabled = false;
    testBtn.innerHTML = '🔌 Test';
  });

  // Save Settings
  container.querySelector('#saveSettings').addEventListener('click', async () => {
    const proxycurlApiKey = container.querySelector('#proxycurlApiKey').value.trim();
    const openaiKey = container.querySelector('#openaiKey').value.trim();
    const crmWebhook = container.querySelector('#crmWebhook').value.trim();
    const autoEnrich = container.querySelector('#autoEnrich').checked;
    const autoScore = container.querySelector('#autoScore').checked;
    const autoDiscover = container.querySelector('#autoDiscover').checked;
    const team = settings.team || ['Jane Doe'];

    setState({
      ...state,
      settings: {
        ...settings,
        linkedinApiKey: proxycurlApiKey,
        openaiKey, crmWebhook,
        autoEnrich, autoScore, autoDiscover,
        team,
      }
    });

    // Send API key to server
    if (proxycurlApiKey) {
      try {
        await fetch('/api/set-key', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ key: proxycurlApiKey }),
        }).catch(console.error);
      } catch (err) {
        // Server may not be running
      }
    }

    addActivity('Settings updated', 'var(--accent-blue)');
    showToast('Settings saved!', 'success');
  });

  // Add team member
  container.querySelector('#addMember').addEventListener('click', () => {
    const input = container.querySelector('#newMember');
    const name = input.value.trim();
    if (!name) return;

    const team = settings.team || ['Jane Doe'];
    team.push(name);
    setState({ ...state, settings: { ...settings, team } });
    showToast(`${name} added to team`, 'success');
    renderSettings(container);
  });

  // Remove team member
  container.querySelector('#teamList').addEventListener('click', (e) => {
    const btn = e.target.closest('.remove-member');
    if (!btn) return;
    const idx = parseInt(btn.dataset.idx);
    const team = settings.team || ['Jane Doe'];
    team.splice(idx, 1);
    setState({ ...state, settings: { ...settings, team } });
    showToast('Team member removed', 'info');
    renderSettings(container);
  });

  // Reset data
  container.querySelector('#resetData').addEventListener('click', () => {
    if (confirm('This will delete ALL leads, activities, and settings. Are you sure?')) {
      localStorage.clear();
      addActivity('All data reset', 'var(--accent-rose)');
      showToast('All data has been reset', 'info');
      window.location.reload();
    }
  });
}

async function checkConnectionStatus(container) {
  const statusEl = container.querySelector('#connectionStatus');
  if (!statusEl) return;

  try {
    const res = await fetch('/api/config');
    const config = await res.json();

    if (config.mode === 'live') {
      statusEl.className = 'connection-status connected';
      statusEl.innerHTML = '🟢 Connected to LinkedIn API — Live data mode active';
    } else {
      statusEl.className = 'connection-status demo';
      statusEl.innerHTML = '🟡 Demo Mode — Add your RapidAPI key above to enable live LinkedIn scraping';
    }
  } catch (err) {
    statusEl.className = 'connection-status offline';
    statusEl.innerHTML = '🔴 Backend Offline — Run <code style="background:rgba(255,255,255,0.1);padding:2px 6px;border-radius:4px;">node server.js</code> to start the server';
  }
}
