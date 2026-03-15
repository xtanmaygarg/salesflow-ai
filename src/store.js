// ================================================
// Store — Central data store + event emitter
// ================================================

const STORAGE_KEY = 'salesflow_ai_data';

const EVENT_LISTENERS = {};

export function on(event, fn) {
  if (!EVENT_LISTENERS[event]) EVENT_LISTENERS[event] = [];
  EVENT_LISTENERS[event].push(fn);
}

export function emit(event, data) {
  (EVENT_LISTENERS[event] || []).forEach(fn => fn(data));
}

// ---- Default seed data ----
function createSeedData() {
  const leads = [
    { id: 1,  name: 'Alex Chen',       company: 'Stripe',           title: 'VP Engineering',       linkedin: 'linkedin.com/in/alexchen',     status: 'scored',    score: 92, email: 'alex.chen@stripe.com',       industry: 'Fintech',      size: '8,000+',   funding: '$2.2B',  techStack: 'Ruby, Go, React',       stage: 'interested' },
    { id: 2,  name: 'Maria Garcia',     company: 'Notion',           title: 'Head of Sales',        linkedin: 'linkedin.com/in/mariagarcia',  status: 'contacted', score: 87, email: 'maria@notion.so',            industry: 'Productivity', size: '1,500+',   funding: '$343M',  techStack: 'TypeScript, React',     stage: 'meeting_booked' },
    { id: 3,  name: 'James Kim',        company: 'Figma',            title: 'Director of Ops',      linkedin: 'linkedin.com/in/jameskim',     status: 'qualified', score: 95, email: 'jamesk@figma.com',           industry: 'Design',       size: '1,200+',   funding: '$330M',  techStack: 'C++, TypeScript, React', stage: 'meeting_booked' },
    { id: 4,  name: 'Sarah Johnson',    company: 'Vercel',           title: 'CTO',                  linkedin: 'linkedin.com/in/sarahj',       status: 'new',       score: null, email: 'sarah@vercel.com',          industry: 'DevTools',     size: '450+',     funding: '$313M',  techStack: 'Next.js, Go',           stage: 'new' },
    { id: 5,  name: 'David Park',       company: 'Linear',           title: 'CEO',                  linkedin: 'linkedin.com/in/davidpark',    status: 'enriched',  score: null, email: 'david@linear.app',          industry: 'Project Mgmt', size: '120+',    funding: '$52M',   techStack: 'TypeScript, React',     stage: 'new' },
    { id: 6,  name: 'Lisa Wang',        company: 'Anthropic',        title: 'Head of Partnerships', linkedin: 'linkedin.com/in/lisawang',     status: 'scored',    score: 88, email: 'lisa@anthropic.com',          industry: 'AI/ML',        size: '800+',     funding: '$4.6B',  techStack: 'Python, Rust',          stage: 'contacted' },
    { id: 7,  name: "Ryan O'Brien",     company: 'Datadog',          title: 'VP Sales',             linkedin: 'linkedin.com/in/ryanob',       status: 'contacted', score: 78, email: 'ryan.obrien@datadoghq.com',  industry: 'Observability', size: '5,000+',  funding: 'Public', techStack: 'Go, Python, React',     stage: 'contacted' },
    { id: 8,  name: 'Emily Zhang',      company: 'Scale AI',         title: 'Director of BD',       linkedin: 'linkedin.com/in/emilyzhang',   status: 'scored',    score: 83, email: 'emily@scale.com',             industry: 'AI/ML',        size: '600+',     funding: '$603M',  techStack: 'Python, React',         stage: 'interested' },
    { id: 9,  name: 'Michael Torres',   company: 'Retool',           title: 'Head of Growth',       linkedin: 'linkedin.com/in/mtorres',      status: 'new',       score: null, email: 'michael@retool.com',        industry: 'DevTools',     size: '500+',     funding: '$445M',  techStack: 'React, Node.js',        stage: 'new' },
    { id: 10, name: 'Priya Patel',      company: 'Confluent',        title: 'CRO',                  linkedin: 'linkedin.com/in/priyap',       status: 'qualified', score: 91, email: 'priya.patel@confluent.io',    industry: 'Data',         size: '3,500+',   funding: 'Public', techStack: 'Java, Kafka',           stage: 'meeting_booked' },
    { id: 11, name: 'Tom Andersen',     company: 'Supabase',         title: 'VP Engineering',       linkedin: 'linkedin.com/in/tomandersen',  status: 'enriched',  score: null, email: 'tom@supabase.com',          industry: 'Database',     size: '200+',     funding: '$116M',  techStack: 'PostgreSQL, Elixir',    stage: 'new' },
    { id: 12, name: 'Aisha Ndong',      company: 'Plaid',            title: 'Sr. Director Sales',   linkedin: 'linkedin.com/in/aishaN',       status: 'scored',    score: 85, email: 'aisha@plaid.com',             industry: 'Fintech',      size: '1,800+',   funding: '$734M',  techStack: 'Python, TypeScript',    stage: 'contacted' },
    { id: 13, name: 'Carlos Rivera',    company: 'Amplitude',        title: 'Head of BD',           linkedin: 'linkedin.com/in/carlosr',      status: 'contacted', score: 74, email: 'carlos@amplitude.com',        industry: 'Analytics',    size: '700+',     funding: 'Public', techStack: 'Java, React',           stage: 'interested' },
    { id: 14, name: 'Hannah Lee',       company: 'Webflow',          title: 'VP Marketing',         linkedin: 'linkedin.com/in/hannahlee',    status: 'new',       score: null, email: 'hannah@webflow.com',        industry: 'No-Code',      size: '600+',     funding: '$334M',  techStack: 'React, Node.js',        stage: 'new' },
    { id: 15, name: 'Nathan Brooks',    company: 'PlanetScale',      title: 'CTO',                  linkedin: 'linkedin.com/in/nathanb',      status: 'scored',    score: 79, email: 'nathan@planetscale.com',      industry: 'Database',     size: '200+',     funding: '$105M',  techStack: 'Go, Vitess, React',     stage: 'new' },
    { id: 16, name: 'Olivia Martin',    company: 'Clerk',            title: 'Head of Sales',        linkedin: 'linkedin.com/in/oliviam',      status: 'enriched',  score: null, email: 'olivia@clerk.com',          industry: 'Auth',         size: '150+',     funding: '$55M',   techStack: 'TypeScript, React',     stage: 'new' },
    { id: 17, name: 'Wei Liu',          company: 'Neon',             title: 'Director Eng',         linkedin: 'linkedin.com/in/weiliu',       status: 'scored',    score: 81, email: 'wei@neon.tech',               industry: 'Database',     size: '180+',     funding: '$104M',  techStack: 'Rust, PostgreSQL',      stage: 'contacted' },
    { id: 18, name: 'Sofia Rossi',      company: 'Loom',             title: 'VP Revenue',           linkedin: 'linkedin.com/in/sofiar',       status: 'contacted', score: 76, email: 'sofia@loom.com',              industry: 'Video',        size: '400+',     funding: '$203M',  techStack: 'React, Python',         stage: 'interested' },
    { id: 19, name: 'Jason Wright',     company: 'Airbyte',          title: 'CEO',                  linkedin: 'linkedin.com/in/jasonw',       status: 'new',       score: null, email: 'jason@airbyte.com',         industry: 'Data',         size: '300+',     funding: '$181M',  techStack: 'Java, Python, React',   stage: 'new' },
    { id: 20, name: 'Rachel Adams',     company: 'Hex',              title: 'Head of Growth',       linkedin: 'linkedin.com/in/rachela',      status: 'scored',    score: 86, email: 'rachel@hex.tech',             industry: 'Analytics',    size: '150+',     funding: '$52M',   techStack: 'Python, React',         stage: 'contacted' },
    { id: 21, name: 'Ben Foster',       company: 'WorkOS',           title: 'CTO',                  linkedin: 'linkedin.com/in/benfoster',    status: 'qualified', score: 93, email: 'ben@workos.com',              industry: 'Auth',         size: '100+',     funding: '$72M',   techStack: 'Ruby, React',           stage: 'closed' },
    { id: 22, name: 'Nina Petrov',      company: 'Dbt Labs',         title: 'VP Sales',             linkedin: 'linkedin.com/in/ninap',        status: 'scored',    score: 89, email: 'nina@getdbt.com',             industry: 'Data',         size: '600+',     funding: '$414M',  techStack: 'Python, React',         stage: 'interested' },
  ];

  const activities = [
    { id: 1,  text: 'Alex Chen scored 92 — High priority lead',          time: '2 min ago',   color: 'var(--accent-green)' },
    { id: 2,  text: 'Outreach sent to Maria Garcia via LinkedIn',        time: '15 min ago',  color: 'var(--accent-blue)' },
    { id: 3,  text: 'James Kim replied — Meeting request detected',      time: '32 min ago',  color: 'var(--accent-violet)' },
    { id: 4,  text: 'Company data enriched for 5 new leads',             time: '1 hr ago',    color: 'var(--accent-teal)' },
    { id: 5,  text: 'Priya Patel moved to Meeting Booked stage',         time: '1.5 hrs ago', color: 'var(--accent-amber)' },
    { id: 6,  text: 'AI scored 8 leads from latest batch import',        time: '2 hrs ago',   color: 'var(--accent-blue)' },
    { id: 7,  text: 'Ben Foster pushed to CRM — Deal closed',            time: '3 hrs ago',   color: 'var(--accent-green)' },
    { id: 8,  text: 'New LinkedIn import: 4 leads from SaaS search',     time: '4 hrs ago',   color: 'var(--accent-teal)' },
  ];

  return { leads, activities, nextId: 23 };
}

// ---- State ----
let state = null;

export function getState() {
  if (!state) loadState();
  return state;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      state = JSON.parse(raw);
      return;
    }
  } catch (e) { /* ignore */ }
  state = createSeedData();
  saveState();
}

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) { /* ignore */ }
}

export function resetState() {
  state = createSeedData();
  saveState();
  emit('stateChanged');
}

export function setState(newState) {
  state = newState;
  saveState();
  emit('stateChanged');
}

// ---- Lead helpers ----
export function getLeads() { return getState().leads; }

export function getLeadById(id) { return getState().leads.find(l => l.id === id); }

export function updateLead(id, updates) {
  const s = getState();
  const idx = s.leads.findIndex(l => l.id === id);
  if (idx !== -1) {
    s.leads[idx] = { ...s.leads[idx], ...updates };
    saveState();
    emit('leadsChanged');
  }
}

export function addLead(lead) {
  const s = getState();
  lead.id = s.nextId++;
  s.leads.push(lead);
  saveState();
  emit('leadsChanged');
}

export function getActivities() { return getState().activities; }

export function addActivity(text, color = 'var(--accent-blue)') {
  const s = getState();
  s.activities.unshift({ id: Date.now(), text, time: 'Just now', color });
  if (s.activities.length > 20) s.activities.pop();
  saveState();
  emit('activitiesChanged');
}

// ---- Pipeline helpers ----
export const STAGES = [
  { key: 'new',            label: 'New' },
  { key: 'contacted',      label: 'Contacted' },
  { key: 'interested',     label: 'Interested' },
  { key: 'meeting_booked', label: 'Meeting Booked' },
  { key: 'closed',         label: 'Closed' },
];

export function getLeadsByStage(stageKey) {
  return getState().leads.filter(l => l.stage === stageKey);
}

export function moveLeadToStage(leadId, stageKey) {
  updateLead(leadId, { stage: stageKey });
  const lead = getLeadById(leadId);
  if (lead) {
    addActivity(`${lead.name} moved to ${STAGES.find(s => s.key === stageKey)?.label}`, 'var(--accent-amber)');
  }
}

// ---- Settings ----
const SETTINGS_KEY = 'salesflow_settings';
const DEFAULT_SETTINGS = {
  linkedinApiKey: '',
  openaiApiKey: '',
  crmApiKey: '',
  autoEnrich: true,
  autoScore: false,
  teamMembers: ['Jane Doe', 'John Smith'],
};

export function getSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_SETTINGS };
  } catch { return { ...DEFAULT_SETTINGS }; }
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  emit('settingsChanged');
}
