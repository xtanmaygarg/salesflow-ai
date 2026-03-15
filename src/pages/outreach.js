// ================================================
// Outreach Page
// ================================================
import { getLeads, addActivity, updateLead } from '../store.js';
import { generateMessage, classifyReply, typeText } from '../ai.js';
import { showToast } from '../utils.js';

export function renderOutreach(container) {
  const leads = getLeads().filter(l => l.score !== null);

  container.innerHTML = `
    <div class="tab-bar" id="outreachTabs">
      <button class="tab active" data-tab="generator">✨ Message Generator</button>
      <button class="tab" data-tab="classifier">🏷️ Reply Classifier</button>
      <button class="tab" data-tab="history">📋 Outreach History</button>
    </div>

    <div id="outreachContent"></div>
  `;

  const tabs = container.querySelector('#outreachTabs');
  const content = container.querySelector('#outreachContent');

  function showTab(tab) {
    tabs.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
    content.style.animation = 'none';
    void content.offsetWidth;
    content.style.animation = 'fadeIn 0.3s var(--ease-out)';

    if (tab === 'generator') renderGenerator(content, leads);
    else if (tab === 'classifier') renderClassifier(content);
    else renderHistory(content);
  }

  tabs.addEventListener('click', (e) => {
    const tab = e.target.closest('.tab');
    if (tab) showTab(tab.dataset.tab);
  });

  showTab('generator');
}

function renderGenerator(container, leads) {
  container.innerHTML = `
    <div class="grid-2">
      <!-- Config Panel -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">Configure Message</span>
        </div>

        <div class="form-group" style="margin-bottom:var(--sp-5);">
          <label class="form-label">Select Lead</label>
          <select class="select" id="leadSelect">
            <option value="">Choose a lead...</option>
            ${leads.map(l => `<option value="${l.id}">${l.name} — ${l.company} (Score: ${l.score})</option>`).join('')}
          </select>
        </div>

        <div class="form-group" style="margin-bottom:var(--sp-5);">
          <label class="form-label">Tone</label>
          <div style="display:flex;gap:var(--sp-3);">
            <button class="btn btn-secondary tone-btn active-tone" data-tone="professional">
              <span>💼</span> Professional
            </button>
            <button class="btn btn-secondary tone-btn" data-tone="casual">
              <span>😊</span> Casual
            </button>
            <button class="btn btn-secondary tone-btn" data-tone="bold">
              <span>🔥</span> Bold
            </button>
          </div>
        </div>

        <div id="leadPreview" style="display:none;margin-bottom:var(--sp-5);">
          <label class="form-label" style="margin-bottom:var(--sp-3);">Lead Preview</label>
          <div class="card" style="background:var(--bg-input);padding:var(--sp-4);" id="leadPreviewContent"></div>
        </div>

        <button class="btn btn-primary" id="generateBtn" style="width:100%;" disabled>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
          Generate Outreach Message
        </button>
      </div>

      <!-- Output Panel -->
      <div class="card">
        <div class="card-header">
          <span class="card-title">Generated Message</span>
          <button class="btn btn-sm btn-ghost" id="copyBtn" style="display:none;">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            Copy
          </button>
        </div>
        <div class="message-output" id="messageOutput">
          <div style="text-align:center;padding:var(--sp-10);color:var(--text-muted);">
            <div style="font-size:2rem;margin-bottom:var(--sp-3);">✍️</div>
            <div>Select a lead and click Generate to create a personalized message</div>
          </div>
        </div>
        <div style="display:flex;gap:var(--sp-3);margin-top:var(--sp-4);justify-content:flex-end;" id="messageActions" hidden>
          <button class="btn btn-secondary" id="regenerateBtn">🔄 Regenerate</button>
          <button class="btn btn-primary" id="sendBtn">📤 Send Outreach</button>
        </div>
      </div>
    </div>
  `;

  let selectedTone = 'professional';
  let selectedLead = null;

  // Tone selection
  container.querySelectorAll('.tone-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      container.querySelectorAll('.tone-btn').forEach(b => b.classList.remove('active-tone'));
      btn.classList.add('active-tone');
      btn.style.borderColor = 'var(--accent-blue)';
      container.querySelectorAll('.tone-btn').forEach(b => {
        if (!b.classList.contains('active-tone')) b.style.borderColor = '';
      });
      selectedTone = btn.dataset.tone;
    });
  });
  // Set first tone as visually active
  container.querySelector('.tone-btn.active-tone').style.borderColor = 'var(--accent-blue)';

  // Lead selection
  const leadSelect = container.querySelector('#leadSelect');
  const generateBtn = container.querySelector('#generateBtn');
  const preview = container.querySelector('#leadPreview');
  const previewContent = container.querySelector('#leadPreviewContent');

  leadSelect.addEventListener('change', () => {
    const id = parseInt(leadSelect.value);
    selectedLead = getLeads().find(l => l.id === id) || null;
    generateBtn.disabled = !selectedLead;

    if (selectedLead) {
      preview.style.display = 'block';
      previewContent.innerHTML = `
        <div style="display:flex;align-items:center;gap:var(--sp-3);margin-bottom:var(--sp-3);">
          <div class="avatar" style="width:32px;height:32px;font-size:var(--fs-xs);">${selectedLead.name.split(' ').map(n => n[0]).join('')}</div>
          <div>
            <div style="font-weight:600;font-size:var(--fs-sm);">${selectedLead.name}</div>
            <div style="font-size:var(--fs-xs);color:var(--text-muted);">${selectedLead.title} at ${selectedLead.company}</div>
          </div>
          <span class="badge badge-blue" style="margin-left:auto;">Score: ${selectedLead.score}</span>
        </div>
        <div style="font-size:var(--fs-xs);color:var(--text-muted);display:flex;gap:var(--sp-4);flex-wrap:wrap;">
          <span>🏢 ${selectedLead.industry || '—'}</span>
          <span>👥 ${selectedLead.size || '—'}</span>
          <span>💰 ${selectedLead.funding || '—'}</span>
        </div>
      `;
    } else {
      preview.style.display = 'none';
    }
  });

  // Generate
  async function doGenerate() {
    if (!selectedLead) return;
    const output = container.querySelector('#messageOutput');
    const actions = container.querySelector('#messageActions');
    const copyBtn = container.querySelector('#copyBtn');

    output.innerHTML = '<div style="padding:var(--sp-8);text-align:center;"><div class="skeleton skeleton-text" style="width:90%;margin-bottom:12px;"></div><div class="skeleton skeleton-text" style="width:80%;margin-bottom:12px;"></div><div class="skeleton skeleton-text" style="width:85%;margin-bottom:12px;"></div><div class="skeleton skeleton-text" style="width:60%;"></div></div>';
    actions.hidden = true;
    copyBtn.style.display = 'none';

    const message = await generateMessage(selectedLead, selectedTone);
    output.innerHTML = '';
    await typeText(output, message, 12);

    actions.hidden = false;
    copyBtn.style.display = 'flex';
  }

  generateBtn.addEventListener('click', doGenerate);
  container.querySelector('#regenerateBtn')?.addEventListener('click', doGenerate);

  // Copy
  container.querySelector('#copyBtn').addEventListener('click', () => {
    const text = container.querySelector('#messageOutput').textContent;
    navigator.clipboard.writeText(text).then(() => showToast('Copied to clipboard!', 'success'));
  });

  // Send
  container.querySelector('#sendBtn').addEventListener('click', () => {
    if (!selectedLead) return;
    updateLead(selectedLead.id, { status: 'contacted', stage: selectedLead.stage === 'new' ? 'contacted' : selectedLead.stage });
    addActivity(`Outreach sent to ${selectedLead.name} at ${selectedLead.company}`, 'var(--accent-blue)');
    showToast(`Message sent to ${selectedLead.name}!`, 'success');
  });
}

function renderClassifier(container) {
  container.innerHTML = `
    <div class="grid-2">
      <div class="card">
        <div class="card-header">
          <span class="card-title">Paste Reply</span>
        </div>
        <div class="form-group" style="margin-bottom:var(--sp-5);">
          <textarea class="textarea" id="replyInput" placeholder="Paste a prospect's reply here to classify it with AI..." style="min-height:200px;"></textarea>
        </div>
        <button class="btn btn-primary" id="classifyBtn" style="width:100%;">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
          Classify Reply
        </button>

        <div style="margin-top:var(--sp-5);">
          <div class="form-label" style="margin-bottom:var(--sp-3);">Try an example:</div>
          <div style="display:flex;flex-direction:column;gap:var(--sp-2);" id="examples">
            <button class="btn btn-sm btn-ghost example-btn" data-text="That sounds great! I'd love to learn more. Can we schedule a call this Thursday?">📅 Meeting request example</button>
            <button class="btn btn-sm btn-ghost example-btn" data-text="Thanks for reaching out, but this isn't something we're looking for right now.">👎 Not interested example</button>
            <button class="btn btn-sm btn-ghost example-btn" data-text="I'm currently out of office until March 20th with limited access to email. I'll get back to you when I return.">✈️ Out of office example</button>
            <button class="btn btn-sm btn-ghost example-btn" data-text="Interesting! I'm not the right person for this, but let me connect you with our VP of Sales who handles these decisions.">🔀 Referral example</button>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <span class="card-title">Classification Result</span>
        </div>
        <div id="classificationResult">
          <div style="text-align:center;padding:var(--sp-10);color:var(--text-muted);">
            <div style="font-size:2rem;margin-bottom:var(--sp-3);">🏷️</div>
            <div>Paste a reply and click Classify to see the AI analysis</div>
          </div>
        </div>
      </div>
    </div>
  `;

  const input = container.querySelector('#replyInput');
  const classifyBtn = container.querySelector('#classifyBtn');
  const resultContainer = container.querySelector('#classificationResult');

  // Example buttons
  container.querySelector('#examples').addEventListener('click', (e) => {
    const btn = e.target.closest('.example-btn');
    if (btn) input.value = btn.dataset.text;
  });

  classifyBtn.addEventListener('click', async () => {
    const text = input.value.trim();
    if (!text) { showToast('Please paste a reply first', 'error'); return; }

    resultContainer.innerHTML = `
      <div style="text-align:center;padding:var(--sp-8);">
        <div class="skeleton" style="width:80px;height:80px;border-radius:50%;margin:0 auto var(--sp-5);"></div>
        <div class="skeleton skeleton-text" style="width:60%;margin:0 auto;"></div>
      </div>
    `;

    const result = await classifyReply(text);

    resultContainer.innerHTML = `
      <div class="classification-result">
        <div style="text-align:center;">
          <svg class="confidence-ring" viewBox="0 0 60 60">
            <circle cx="30" cy="30" r="26" fill="none" stroke="rgba(255,255,255,0.06)" stroke-width="4"/>
            <circle cx="30" cy="30" r="26" fill="none" stroke="${result.color}" stroke-width="4"
              stroke-dasharray="${(result.confidence / 100) * 163.36} 163.36"
              stroke-linecap="round"
              transform="rotate(-90 30 30)"
              style="transition: stroke-dasharray 1s var(--ease-out);"/>
            <text x="30" y="33" text-anchor="middle" fill="${result.color}" font-size="13" font-weight="700">${result.confidence}%</text>
          </svg>
        </div>
        <div style="flex:1;">
          <div style="font-size:var(--fs-xs);color:var(--text-muted);margin-bottom:4px;">Classification</div>
          <div class="classification-label" style="color:${result.color};">
            ${result.icon} ${result.label}
          </div>
          <div style="font-size:var(--fs-sm);color:var(--text-secondary);margin-top:var(--sp-3);">
            ${getClassificationAdvice(result.label)}
          </div>
        </div>
      </div>
    `;
  });
}

function getClassificationAdvice(label) {
  const advice = {
    'Meeting Request': '✅ <strong>Action:</strong> Respond immediately with calendar link. Move lead to "Meeting Booked" stage.',
    'Interested': '📧 <strong>Action:</strong> Send follow-up with more details and a proposed meeting time.',
    'Not Interested': '🔄 <strong>Action:</strong> Thank them, add to nurture sequence for future outreach.',
    'Out of Office': '⏰ <strong>Action:</strong> Schedule follow-up for after their return date.',
    'Referral': '🤝 <strong>Action:</strong> Connect with the referred person, mention the introduction.',
  };
  return advice[label] || 'Review and take appropriate action.';
}

function renderHistory(container) {
  const leads = getLeads().filter(l => l.status === 'contacted' || l.status === 'qualified');

  container.innerHTML = `
    <div class="card">
      <div class="card-header">
        <span class="card-title">Outreach History</span>
        <span class="badge badge-blue">${leads.length} contacted</span>
      </div>
      ${leads.length === 0 ? `
        <div class="empty-state">
          <div style="font-size:2rem;margin-bottom:var(--sp-3);">📭</div>
          <div>No outreach sent yet. Generate and send messages from the Message Generator tab.</div>
        </div>
      ` : `
        <div style="display:flex;flex-direction:column;gap:var(--sp-3);">
          ${leads.map(l => `
            <div style="display:flex;align-items:center;gap:var(--sp-4);padding:var(--sp-3) var(--sp-4);border:1px solid var(--border-color);border-radius:var(--radius-md);background:var(--bg-input);">
              <div class="avatar" style="width:36px;height:36px;font-size:var(--fs-xs);">${l.name.split(' ').map(n => n[0]).join('')}</div>
              <div style="flex:1;">
                <div style="font-weight:600;font-size:var(--fs-sm);">${l.name}</div>
                <div style="font-size:var(--fs-xs);color:var(--text-muted);">${l.company} — ${l.title}</div>
              </div>
              <span class="badge badge-amber">Contacted</span>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;
}
