// ================================================
// Router — lightweight hash-based SPA router
// ================================================

const routes = {};
let currentPage = '';

export function registerRoute(path, renderFn) {
  routes[path] = renderFn;
}

export function navigateTo(path) {
  window.location.hash = path;
}

export function getCurrentPage() {
  return currentPage;
}

export function initRouter() {
  const handleRoute = () => {
    const hash = window.location.hash || '#/dashboard';
    // Strip any extra fragments or query strings
    const path = hash.replace('#', '').split('#')[0].split('?')[0];
    const renderFn = routes[path];
    const container = document.getElementById('pageContent');

    if (!renderFn || !container) return;

    currentPage = path;

    // Update page title in topbar
    const titleMap = {
      '/dashboard': 'Dashboard',
      '/leads': 'Leads',
      '/outreach': 'Outreach',
      '/pipeline': 'Pipeline',
      '/settings': 'Settings',
    };
    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) pageTitle.textContent = titleMap[path] || 'Dashboard';

    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
      const linkPage = link.getAttribute('data-page');
      link.classList.toggle('active', `/${linkPage}` === path);
    });

    // Fade transition
    container.style.opacity = '0';
    container.style.transform = 'translateY(8px)';

    setTimeout(() => {
      container.innerHTML = '';
      renderFn(container);
      // Trigger reflow
      void container.offsetWidth;
      container.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
      container.style.opacity = '1';
      container.style.transform = 'translateY(0)';
    }, 150);
  };

  window.addEventListener('hashchange', handleRoute);
  // Initial route
  handleRoute();
}
