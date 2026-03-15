// ================================================
// Dashboard Page
// ================================================
import { getLeads, getActivities, STAGES, getLeadsByStage } from '../store.js';

export function renderDashboard(container) {
  const leads = getLeads();
  const activities = getActivities();

  const totalLeads = leads.length;
  const qualified = leads.filter(l => l.status === 'qualified').length;
  const contacted = leads.filter(l => ['contacted', 'qualified'].includes(l.status)).length;
  const meetingsBooked = leads.filter(l => l.stage === 'meeting_booked').length;
  const closedDeals = leads.filter(l => l.stage === 'closed').length;

  container.innerHTML = `
    <!-- KPI Cards -->
    <div class="kpi-grid" style="margin-bottom: var(--sp-8);">
      <div class="kpi-card" style="animation: slideUp 0.3s var(--ease-out) both;">
        <div class="kpi-label">Total Leads</div>
        <div class="kpi-value" data-count="${totalLeads}">0</div>
        <div class="kpi-trend up">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          +12% this week
        </div>
      </div>
      <div class="kpi-card" style="animation: slideUp 0.3s var(--ease-out) 0.05s both;">
        <div class="kpi-label">Qualified</div>
        <div class="kpi-value" data-count="${qualified}">0</div>
        <div class="kpi-trend up">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          +8% this week
        </div>
      </div>
      <div class="kpi-card" style="animation: slideUp 0.3s var(--ease-out) 0.1s both;">
        <div class="kpi-label">Outreach Sent</div>
        <div class="kpi-value" data-count="${contacted}">0</div>
        <div class="kpi-trend up">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          +24% this week
        </div>
      </div>
      <div class="kpi-card" style="animation: slideUp 0.3s var(--ease-out) 0.15s both;">
        <div class="kpi-label">Calls Booked</div>
        <div class="kpi-value" data-count="${meetingsBooked}">0</div>
        <div class="kpi-trend up">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>
          +18% this week
        </div>
      </div>
    </div>

    <!-- Middle Row: Funnel + AI Insights -->
    <div class="grid-2" style="margin-bottom: var(--sp-8);">
      <!-- Pipeline Funnel -->
      <div class="card" style="animation: slideUp 0.4s var(--ease-out) 0.2s both;">
        <div class="card-header">
          <span class="card-title">Pipeline Funnel</span>
        </div>
        <div id="funnelChart"></div>
      </div>
      <!-- AI Insights -->
      <div class="card" style="animation: slideUp 0.4s var(--ease-out) 0.25s both;">
        <div class="card-header">
          <span class="card-title">✨ AI Insights</span>
        </div>
        <div id="aiInsights" style="font-size: var(--fs-sm); line-height: 1.8; color: var(--text-secondary);">
          <div class="skeleton skeleton-text" style="width:100%;height:14px;margin-bottom:10px;"></div>
          <div class="skeleton skeleton-text" style="width:90%;height:14px;margin-bottom:10px;"></div>
          <div class="skeleton skeleton-text" style="width:75%;height:14px;"></div>
        </div>
      </div>
    </div>

    <!-- Activity Feed -->
    <div class="card" style="animation: slideUp 0.4s var(--ease-out) 0.3s both;">
      <div class="card-header">
        <span class="card-title">Recent Activity</span>
        <span class="badge badge-blue">${activities.length} events</span>
      </div>
      <div id="activityFeed"></div>
    </div>
  `;

  // Animate KPI counters
  container.querySelectorAll('.kpi-value[data-count]').forEach(el => {
    animateCounter(el, parseInt(el.dataset.count));
  });

  // Render funnel
  renderFunnel(container.querySelector('#funnelChart'), leads);

  // Render activity feed
  renderActivityFeed(container.querySelector('#activityFeed'), activities);

  // Simulate AI insights with delay
  setTimeout(() => {
    const insights = container.querySelector('#aiInsights');
    if (insights) {
      const scored = leads.filter(l => l.score !== null);
      const avgScore = scored.length ? Math.round(scored.reduce((a, l) => a + l.score, 0) / scored.length) : 0;
      const topCompany = scored.sort((a, b) => (b.score || 0) - (a.score || 0))[0];
      insights.innerHTML = `
        <div style="margin-bottom: var(--sp-4);">
          <div style="display:flex;align-items:center;gap:var(--sp-2);margin-bottom:var(--sp-3);">
            <span style="font-size:1.1rem;">🎯</span>
            <strong style="color:var(--text-primary);">Pipeline Health: Strong</strong>
          </div>
          <p>Your average lead score is <strong style="color:var(--accent-blue);">${avgScore}/100</strong>, which is above the benchmark of 65. ${topCompany ? `<strong>${topCompany.name}</strong> at ${topCompany.company} is your highest-priority lead (score: ${topCompany.score}).` : ''}</p>
        </div>
        <div style="margin-bottom: var(--sp-4);">
          <div style="display:flex;align-items:center;gap:var(--sp-2);margin-bottom:var(--sp-3);">
            <span style="font-size:1.1rem;">💡</span>
            <strong style="color:var(--text-primary);">Recommendation</strong>
          </div>
          <p>You have <strong style="color:var(--accent-amber);">${leads.filter(l => l.status === 'new').length} unscored leads</strong> in the pipeline. Run AI scoring to identify high-value prospects before they go cold.</p>
        </div>
        <div>
          <div style="display:flex;align-items:center;gap:var(--sp-2);margin-bottom:var(--sp-3);">
            <span style="font-size:1.1rem;">📈</span>
            <strong style="color:var(--text-primary);">Conversion Rate</strong>
          </div>
          <p>Your contact-to-meeting conversion is <strong style="color:var(--accent-green);">${totalLeads > 0 ? Math.round((meetingsBooked / Math.max(1, contacted)) * 100) : 0}%</strong>, up from 28% last month. Great job personalizing outreach!</p>
        </div>
      `;
      insights.style.animation = 'fadeIn 0.5s var(--ease-out)';
    }
  }, 1200);
}

function animateCounter(el, target) {
  const duration = 1200;
  const start = performance.now();

  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out quart
    const eased = 1 - Math.pow(1 - progress, 4);
    el.textContent = Math.round(eased * target);
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

function renderFunnel(container, leads) {
  const stageColors = [
    'linear-gradient(90deg, #4F8EF7, #6BA0FA)',
    'linear-gradient(90deg, #6366F1, #818CF8)',
    'linear-gradient(90deg, #A855F7, #C084FC)',
    'linear-gradient(90deg, #22C55E, #4ADE80)',
    'linear-gradient(90deg, #2DD4BF, #5EEAD4)',
  ];

  const stageData = [
    { label: 'New',            count: leads.filter(l => l.stage === 'new').length },
    { label: 'Contacted',      count: leads.filter(l => l.stage === 'contacted').length },
    { label: 'Interested',     count: leads.filter(l => l.stage === 'interested').length },
    { label: 'Meeting Booked', count: leads.filter(l => l.stage === 'meeting_booked').length },
    { label: 'Closed',         count: leads.filter(l => l.stage === 'closed').length },
  ];

  const maxCount = Math.max(...stageData.map(s => s.count), 1);

  container.innerHTML = stageData.map((stage, i) => {
    const pct = Math.max(20, (stage.count / maxCount) * 100);
    return `
      <div class="funnel-bar" style="width: 0%; background: ${stageColors[i]}; animation-delay: ${i * 0.1}s;" data-target-width="${pct}%">
        <span>${stage.label}</span>
        <span style="margin-left:auto; opacity:0.9;">${stage.count}</span>
      </div>
    `;
  }).join('');

  // Animate widths
  setTimeout(() => {
    container.querySelectorAll('.funnel-bar').forEach(bar => {
      bar.style.transition = 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)';
      bar.style.width = bar.dataset.targetWidth;
    });
  }, 300);
}

function renderActivityFeed(container, activities) {
  container.innerHTML = activities.slice(0, 8).map((a, i) => `
    <div class="activity-item" style="animation: slideIn 0.3s var(--ease-out) ${i * 0.05}s both;">
      <div class="activity-dot" style="background: ${a.color};"></div>
      <div style="flex:1;">
        <div>${a.text}</div>
        <div class="activity-time">${a.time}</div>
      </div>
    </div>
  `).join('');
}
