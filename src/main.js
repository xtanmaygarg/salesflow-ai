// ================================================
// Main Entry — App initialisation
// ================================================
import { registerRoute, initRouter, navigateTo } from './router.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderLeads, setSearchQuery } from './pages/leads.js';
import { renderOutreach } from './pages/outreach.js';
import { renderPipeline } from './pages/pipeline.js';
import { renderSettings } from './pages/settings.js';
import { getState, getActivities, on } from './store.js';

// Ensure state is loaded
getState();

// Register routes
registerRoute('/dashboard', renderDashboard);
registerRoute('/leads', renderLeads);
registerRoute('/outreach', renderOutreach);
registerRoute('/pipeline', renderPipeline);
registerRoute('/settings', renderSettings);

// Boot router
initRouter();

// ================================================
// Global Search
// ================================================
const searchInput = document.getElementById('globalSearch');
let searchDebounce = null;

if (searchInput) {
  searchInput.addEventListener('input', () => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      const query = searchInput.value.trim();
      setSearchQuery(query);

      // Navigate to leads page if not already there
      const hash = window.location.hash || '#/dashboard';
      if (hash !== '#/leads') {
        navigateTo('/leads');
      } else {
        // Re-render leads page with search
        const container = document.getElementById('pageContent');
        if (container) renderLeads(container);
      }
    }, 300);
  });

  // Clear search on Escape
  searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      searchInput.value = '';
      setSearchQuery('');
      const container = document.getElementById('pageContent');
      if (container && window.location.hash === '#/leads') renderLeads(container);
    }
  });
}

// ================================================
// Notifications Dropdown
// ================================================
const notifBtn = document.getElementById('notificationBtn');
const notifDropdown = document.getElementById('notificationDropdown');
let notifOpen = false;

function renderNotifications() {
  const activities = getActivities();
  notifDropdown.innerHTML = `
    <div class="notification-dropdown-header">
      <span>🔔 Notifications</span>
      <span class="badge badge-blue">${activities.length}</span>
    </div>
    <div class="notification-list">
      ${activities.length === 0
        ? '<div style="padding:var(--sp-8);text-align:center;color:var(--text-muted);font-size:var(--fs-sm);">No notifications yet</div>'
        : activities.slice(0, 10).map(a => `
          <div class="notification-item">
            <div class="activity-dot" style="background:${a.color};margin-top:6px;"></div>
            <div style="flex:1;">
              <div style="font-size:var(--fs-sm);">${a.text}</div>
              <div style="font-size:var(--fs-xs);color:var(--text-muted);margin-top:2px;">${a.time}</div>
            </div>
          </div>
        `).join('')
      }
    </div>
  `;
}

if (notifBtn && notifDropdown) {
  notifBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    notifOpen = !notifOpen;
    if (notifOpen) {
      renderNotifications();
      notifDropdown.style.display = 'block';
    } else {
      notifDropdown.style.display = 'none';
    }
  });

  // Close on click outside
  document.addEventListener('click', (e) => {
    if (notifOpen && !notifBtn.contains(e.target)) {
      notifOpen = false;
      notifDropdown.style.display = 'none';
    }
  });

  // Update notifications when activities change
  on('activitiesChanged', () => {
    if (notifOpen) renderNotifications();
    // Flash the dot
    const dot = notifBtn.querySelector('.notification-dot');
    if (dot) {
      dot.style.animation = 'pulse 0.5s ease 3';
      setTimeout(() => { dot.style.animation = ''; }, 1500);
    }
  });
}
