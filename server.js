// ================================================
// SalesFlow AI — Express Backend Server
// ================================================
import express from 'express';
import cors from 'cors';
import { generateDemoLeads, generateDemoEnrichment, generateDemoCompanies } from './demo-data.js';

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// ---- In-memory API key store (set via settings) ----
let proxycurlApiKey = '';

// ================================================
// Set API Key (from frontend settings)
// ================================================
app.post('/api/set-key', (req, res) => {
  const { key } = req.body;
  proxycurlApiKey = key || '';
  res.json({ success: true, mode: proxycurlApiKey ? 'live' : 'demo' });
});

// ================================================
// Config — tells frontend whether API is connected
// ================================================
app.get('/api/config', (req, res) => {
  res.json({
    mode: proxycurlApiKey ? 'live' : 'demo',
    hasApiKey: !!proxycurlApiKey,
  });
});

// ================================================
// Search Leads — LinkedIn people search
// ================================================
app.get('/api/search-leads', async (req, res) => {
  const { query, title, industry, count } = req.query;
  const resultCount = Math.min(parseInt(count) || 8, 20);

  // If we have an API key, try the real API
  if (proxycurlApiKey) {
    try {
      const results = await searchLinkedInPeople(query, title, resultCount);
      return res.json({ leads: results, mode: 'live', source: 'linkedin' });
    } catch (err) {
      console.error('Proxycurl API error, falling back to demo:', err.message);
      // Fall through to demo mode
    }
  }

  // Demo mode — generate realistic leads
  await simulateDelay(800, 1500);
  const leads = generateDemoLeads(query, title, industry, resultCount);
  res.json({ leads, mode: 'demo', source: 'demo_data' });
});

// ================================================
// Enrich Profile — Get details for a LinkedIn URL
// ================================================
app.get('/api/enrich-profile', async (req, res) => {
  const { linkedin_url } = req.query;

  if (!linkedin_url) {
    return res.status(400).json({ error: 'linkedin_url is required' });
  }

  if (proxycurlApiKey) {
    try {
      const profile = await enrichLinkedInProfile(linkedin_url);
      return res.json({ profile, mode: 'live' });
    } catch (err) {
      console.error('Proxycurl enrich error, falling back to demo:', err.message);
    }
  }

  await simulateDelay(500, 1000);
  const profile = generateDemoEnrichment(linkedin_url);
  res.json({ profile, mode: 'demo' });
});

// ================================================
// Search Companies
// ================================================
app.get('/api/search-companies', async (req, res) => {
  const { query } = req.query;

  if (proxycurlApiKey) {
    try {
      const companies = await searchLinkedInCompanies(query);
      return res.json({ companies, mode: 'live' });
    } catch (err) {
      console.error('Company search error (Proxycurl), falling back to demo:', err.message);
    }
  }

  await simulateDelay(400, 800);
  const companies = generateDemoCompanies(query);
  res.json({ companies, mode: 'demo' });
});

// ================================================
// Test Connection — verify API key works
// ================================================
app.get('/api/test-connection', async (req, res) => {
  if (!proxycurlApiKey) {
    return res.json({ success: false, mode: 'demo', message: 'No API key configured. Running in demo mode.' });
  }

  try {
    const response = await fetch('https://nubela.co/proxycurl/api/v2/linkedin?url=https://www.linkedin.com/in/williamhgates/', {
      headers: {
        'Authorization': `Bearer ${proxycurlApiKey}`
      },
    });

    if (response.ok) {
      return res.json({ success: true, mode: 'live', message: 'Connected to Proxycurl API!' });
    } else {
      const err = await response.text();
      return res.json({ success: false, mode: 'demo', message: `API error: ${response.status}. Check your key.` });
    }
  } catch (err) {
    return res.json({ success: false, mode: 'demo', message: `Connection failed: ${err.message}` });
  }
});

// ================================================
// Proxycurl API Calls (Real)
// ================================================
async function searchLinkedInPeople(query, titleFilter, count) {
  // Use Proxycurl Employee Search API (if search by company)
  // Proxycurl doesn't have a direct "search literally everything" free endpoint,
  // so we'll map their response formats.
  
  // For standard people search, we use Employee Search endpoint
  const url = `https://nubela.co/proxycurl/api/linkedin/company/employees/search?keyword=${encodeURIComponent(query || 'software engineer')}&page_size=${count}`;

  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${proxycurlApiKey}`
    },
  });

  if (!response.ok) {
    throw new Error(`API returned ${response.status}`);
  }

  const data = await response.json();

  // Map API response to our lead format
  return (data.employees || []).map(person => ({
    name: person.profile_url ? decodeURIComponent(person.profile_url.split('/in/')[1]?.replace(/\/$/, '')).replace(/-/g, ' ') : 'Unknown',
    title: person.profile_url || 'Unknown', // We only get basic metadata from Employee Search
    company: query || 'Unknown',
    industry: '',
    email: '',
    linkedin: person.profile_url || '',
    location: '',
    size: '',
    funding: '',
    techStack: '',
    source: 'proxycurl_api',
  }));
}

async function enrichLinkedInProfile(linkedinUrl) {
  const url = `https://nubela.co/proxycurl/api/v2/linkedin?url=${encodeURIComponent(linkedinUrl)}`;

  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${proxycurlApiKey}`
    },
  });

  if (!response.ok) {
    throw new Error(`API returned ${response.status}`);
  }

  const profile = await response.json();

  return {
    name: profile.full_name || `${profile.first_name || ''} ${profile.last_name || ''}`.trim(),
    title: profile.headline || profile.occupation || '',
    company: profile.experiences && profile.experiences.length > 0 ? profile.experiences[0].company : '',
    industry: profile.industry || '',
    email: '',
    linkedin: linkedinUrl,
    location: profile.city || profile.country || '',
    summary: profile.summary || profile.about || '',
    source: 'proxycurl_api',
  };
}

async function searchLinkedInCompanies(query) {
  // Proxycurl Company Profile API (fallback via person search)
  // Just throwing an error here to trigger Demo Mode fallback, 
  // since proxycurl's free tier is strictly profile-based
  throw new Error('Proxycurl company search not implemented in free tier');
}

// ================================================
// Utility
// ================================================
function simulateDelay(min, max) {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ================================================
// Start Server
// ================================================
app.listen(PORT, () => {
  console.log(`\n  🚀 SalesFlow AI Backend running at http://localhost:${PORT}`);
  console.log(`  📡 Mode: ${proxycurlApiKey ? 'LIVE (Proxycurl API key set)' : 'DEMO (no API key)'}`);
  console.log(`  💡 Set your Proxycurl API key in the Settings page to enable live LinkedIn scraping\n`);
});
