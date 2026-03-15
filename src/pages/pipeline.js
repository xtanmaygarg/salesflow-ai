// ================================================
// Pipeline Page — Kanban Board with CRM Export
// ================================================
import { getLeads, STAGES, moveLeadToStage, addActivity, updateLead } from '../store.js';
import { showToast } from '../utils.js';

export function renderPipeline(container) {
  const leads = getLeads();

  container.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--sp-6);">
      <div style="display:flex;align-items:center;gap:var(--sp-4);">
        <span style="font-size:var(--fs-sm);color:var(--text-secondary);">
          ${leads.length} total leads · ${leads.filter(l => l.stage === 'closed').length} closed deals
        </span>
      </div>
      <button class="btn btn-secondary" id="exportCRM">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        Export to CRM
      </button>
    </div>

    <div class="kanban-board" id="kanbanBoard"></div>
  `;

  const board = container.querySelector('#kanbanBoard');

  const stageColors = {
    new: 'var(--accent-blue)',
    contacted: 'var(--accent-violet)',
    interested: 'var(--accent-amber)',
    meeting_booked: 'var(--accent-teal)',
    closed: 'var(--accent-green)',
  };

  STAGES.forEach(stage => {
    const stageLeads = leads.filter(l => l.stage === stage.key);

    const col = document.createElement('div');
    col.className = 'kanban-column';
    col.style.animation = `slideUp 0.4s var(--ease-out) ${STAGES.indexOf(stage) * 0.07}s both`;
    col.innerHTML = `
      <div class="kanban-column-header">
        <div style="display:flex;align-items:center;gap:var(--sp-2);">
          <div style="width:8px;height:8px;border-radius:50%;background:${stageColors[stage.key]};"></div>
          ${stage.label}
        </div>
        <span class="kanban-count">${stageLeads.length}</span>
      </div>
      <div class="kanban-cards" data-stage="${stage.key}">
        ${stageLeads.map(lead => createCardHTML(lead, stage.key)).join('')}
      </div>
    `;

    board.appendChild(col);
  });

  // Enable drag and drop
  enableDragAndDrop(board, container);

  // CRM Export button
  container.querySelector('#exportCRM').addEventListener('click', () => {
    exportToCRM();
  });
}

function getScoreColor(score) {
  if (score >= 85) return 'green';
  if (score >= 70) return 'blue';
  if (score >= 50) return 'amber';
  return 'rose';
}

function createCardHTML(lead, stageKey) {
  return `
    <div class="kanban-card" draggable="true" data-id="${lead.id}">
      <div style="display:flex;align-items:center;gap:var(--sp-2);margin-bottom:var(--sp-2);">
        <div class="avatar" style="width:26px;height:26px;font-size:10px;">${lead.name.split(' ').map(n => n[0]).join('')}</div>
        <div class="kanban-card-name">${lead.name}</div>
      </div>
      <div class="kanban-card-company">${lead.company} · ${lead.title}</div>
      <div class="kanban-card-footer">
        ${lead.score != null ? `
          <span class="badge badge-${getScoreColor(lead.score)}" style="font-size:10px;">⚡ ${lead.score}</span>
        ` : '<span></span>'}
        ${stageKey !== 'closed' ? `
          <button class="btn btn-sm btn-ghost crm-btn" data-id="${lead.id}" title="Push to CRM" style="font-size:11px;">
            🚀 CRM
          </button>
        ` : '<span class="badge badge-green" style="font-size:10px;">✓ Closed</span>'}
      </div>
    </div>
  `;
}

function enableDragAndDrop(board, container) {
  let draggedEl = null;

  board.addEventListener('dragstart', (e) => {
    const card = e.target.closest('.kanban-card');
    if (!card) return;
    draggedEl = card;
    card.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', card.dataset.id);
  });

  board.addEventListener('dragend', (e) => {
    const card = e.target.closest('.kanban-card');
    if (card) card.classList.remove('dragging');
    draggedEl = null;
    board.querySelectorAll('.kanban-cards').forEach(c => c.classList.remove('drag-over'));
  });

  board.addEventListener('dragover', (e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const cardsList = e.target.closest('.kanban-cards');
    if (cardsList) {
      board.querySelectorAll('.kanban-cards').forEach(c => c.classList.remove('drag-over'));
      cardsList.classList.add('drag-over');
    }
  });

  board.addEventListener('dragleave', (e) => {
    const cardsList = e.target.closest('.kanban-cards');
    if (cardsList && !cardsList.contains(e.relatedTarget)) {
      cardsList.classList.remove('drag-over');
    }
  });

  board.addEventListener('drop', (e) => {
    e.preventDefault();
    const cardsList = e.target.closest('.kanban-cards');
    if (!cardsList || !draggedEl) return;
    cardsList.classList.remove('drag-over');

    const leadId = parseInt(draggedEl.dataset.id);
    const newStage = cardsList.dataset.stage;

    moveLeadToStage(leadId, newStage);
    showToast(`Lead moved to ${STAGES.find(s => s.key === newStage)?.label}`, 'success');

    // Re-render
    renderPipeline(container);
  });

  // CRM push buttons (delegated)
  board.addEventListener('click', (e) => {
    const crmBtn = e.target.closest('.crm-btn');
    if (!crmBtn) return;

    const leadId = parseInt(crmBtn.dataset.id);
    const lead = getLeads().find(l => l.id === leadId);
    if (!lead) return;

    crmBtn.disabled = true;
    crmBtn.textContent = '⏳';

    // Simulate CRM push + generate single-lead CRM file
    setTimeout(() => {
      moveLeadToStage(leadId, 'closed');
      addActivity(`${lead.name} pushed to CRM — Deal closed!`, 'var(--accent-green)');
      showToast(`${lead.name} synced to CRM! 🎉`, 'success');

      // Download single lead CRM file
      downloadLeadCRM(lead);
      renderPipeline(container);
    }, 800);
  });
}

// ============================================================
// CRM Export
// ============================================================
function exportToCRM() {
  const leads = getLeads().filter(l =>
    l.stage === 'closed' || l.stage === 'meeting_booked' || l.status === 'qualified'
  );

  if (leads.length === 0) {
    showToast('No qualified/closed leads to export', 'info');
    return;
  }

  const headers = ['Name', 'Email', 'Company', 'Title', 'LinkedIn', 'Industry', 'Company Size', 'Funding', 'AI Score', 'Stage', 'Status'];
  const rows = leads.map(l => [
    l.name, l.email || '', l.company, l.title, l.linkedin || '',
    l.industry || '', l.size || '', l.funding || '', l.score ?? '',
    l.stage, l.status
  ]);

  const csv = [
    headers.join(','),
    ...rows.map(r => r.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
  ].join('\n');

  downloadFile(csv, 'salesflow_crm_export.csv', 'text/csv');
  showToast(`Exported ${leads.length} CRM-ready leads!`, 'success');
  addActivity(`Exported ${leads.length} leads to CRM`, 'var(--accent-green)');
}

function downloadLeadCRM(lead) {
  const headers = ['Name', 'Email', 'Company', 'Title', 'LinkedIn', 'Industry', 'AI Score', 'Stage'];
  const row = [lead.name, lead.email || '', lead.company, lead.title, lead.linkedin || '', lead.industry || '', lead.score ?? '', lead.stage];

  const csv = [
    headers.join(','),
    row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
  ].join('\n');

  downloadFile(csv, `crm_${lead.name.replace(/\s+/g, '_').toLowerCase()}.csv`, 'text/csv');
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
