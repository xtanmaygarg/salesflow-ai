// ================================================
// Demo Data — Large pool of realistic leads
// ================================================

const firstNames = [
  'James', 'Sarah', 'Michael', 'Emily', 'David', 'Jessica', 'Daniel', 'Ashley',
  'Robert', 'Amanda', 'William', 'Stephanie', 'Christopher', 'Nicole', 'Matthew',
  'Jennifer', 'Andrew', 'Elizabeth', 'Joshua', 'Megan', 'Ryan', 'Lauren', 'Brandon',
  'Rachel', 'Kevin', 'Samantha', 'Jason', 'Katherine', 'Justin', 'Natalie',
  'Tyler', 'Christine', 'Aaron', 'Michelle', 'Brian', 'Lisa', 'Patrick', 'Angela',
  'Alexander', 'Maria', 'Nathan', 'Diana', 'Eric', 'Hannah', 'Steven', 'Sophia',
  'Mark', 'Olivia', 'Peter', 'Emma', 'Raj', 'Priya', 'Wei', 'Yuki', 'Carlos',
  'Ana', 'Marco', 'Sofia', 'Ahmed', 'Fatima', 'Sven', 'Ingrid', 'Akira', 'Mei',
  'Omar', 'Leila', 'Noah', 'Ava', 'Ethan', 'Isabella', 'Lucas', 'Mia',
  'Benjamin', 'Charlotte', 'Sebastian', 'Amelia', 'Henry', 'Harper', 'Leo', 'Ella',
];

const lastNames = [
  'Chen', 'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller',
  'Davis', 'Rodriguez', 'Martinez', 'Anderson', 'Taylor', 'Thomas', 'Moore',
  'Jackson', 'Martin', 'Lee', 'Thompson', 'White', 'Harris', 'Clark', 'Lewis',
  'Robinson', 'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Hill',
  'Green', 'Adams', 'Baker', 'Nelson', 'Carter', 'Mitchell', 'Patel', 'Kumar',
  'Singh', 'Kim', 'Park', 'Zhang', 'Liu', 'Wang', 'Tanaka', 'Sato', 'Müller',
  'Schmidt', 'Fischer', 'Costa', 'Rossi', 'Eriksson', 'Johansson', 'Nakamura',
  'Yamamoto', 'O\'Brien', 'Murphy', 'Sullivan', 'Campbell', 'Stewart', 'Morgan',
  'Brooks', 'Foster', 'Rivera', 'Hayes', 'Long', 'Reed', 'Perry', 'Powell',
  'Bennett', 'Wood', 'Barnes', 'Ross', 'Henderson', 'Coleman', 'Jenkins', 'Cox',
];

const companies = [
  { name: 'Stripe', industry: 'Fintech', size: '8,000+', funding: '$2.2B', techStack: 'Ruby, Go, React' },
  { name: 'Notion', industry: 'Productivity', size: '1,500+', funding: '$343M', techStack: 'TypeScript, React' },
  { name: 'Figma', industry: 'Design', size: '1,200+', funding: '$330M', techStack: 'C++, TypeScript, React' },
  { name: 'Vercel', industry: 'DevTools', size: '450+', funding: '$313M', techStack: 'Next.js, Go' },
  { name: 'Linear', industry: 'Productivity', size: '120+', funding: '$52M', techStack: 'TypeScript, React' },
  { name: 'Anthropic', industry: 'AI/ML', size: '800+', funding: '$4.6B', techStack: 'Python, Rust' },
  { name: 'Datadog', industry: 'Observability', size: '5,000+', funding: 'Public', techStack: 'Go, Python, React' },
  { name: 'Scale AI', industry: 'AI/ML', size: '600+', funding: '$603M', techStack: 'Python, React' },
  { name: 'Retool', industry: 'DevTools', size: '500+', funding: '$445M', techStack: 'React, Node.js' },
  { name: 'Confluent', industry: 'Data', size: '3,500+', funding: 'Public', techStack: 'Java, Kafka' },
  { name: 'Supabase', industry: 'Database', size: '200+', funding: '$116M', techStack: 'PostgreSQL, Elixir' },
  { name: 'Plaid', industry: 'Fintech', size: '1,800+', funding: '$734M', techStack: 'Python, TypeScript' },
  { name: 'Amplitude', industry: 'Analytics', size: '700+', funding: 'Public', techStack: 'Java, React' },
  { name: 'Webflow', industry: 'No-Code', size: '600+', funding: '$334M', techStack: 'React, Node.js' },
  { name: 'PlanetScale', industry: 'Database', size: '200+', funding: '$105M', techStack: 'Go, Vitess, React' },
  { name: 'Clerk', industry: 'Auth', size: '150+', funding: '$55M', techStack: 'TypeScript, React' },
  { name: 'Neon', industry: 'Database', size: '180+', funding: '$104M', techStack: 'Rust, PostgreSQL' },
  { name: 'Loom', industry: 'Video', size: '400+', funding: '$203M', techStack: 'React, Python' },
  { name: 'Airbyte', industry: 'Data', size: '300+', funding: '$181M', techStack: 'Java, Python, React' },
  { name: 'Hex', industry: 'Analytics', size: '150+', funding: '$52M', techStack: 'Python, React' },
  { name: 'WorkOS', industry: 'Auth', size: '100+', funding: '$72M', techStack: 'Ruby, React' },
  { name: 'Dbt Labs', industry: 'Data', size: '600+', funding: '$414M', techStack: 'Python, React' },
  { name: 'Raycast', industry: 'Productivity', size: '50+', funding: '$30M', techStack: 'Swift, TypeScript' },
  { name: 'Railway', industry: 'DevTools', size: '80+', funding: '$45M', techStack: 'Go, TypeScript' },
  { name: 'Resend', industry: 'DevTools', size: '40+', funding: '$7M', techStack: 'TypeScript, React' },
  { name: 'Cal.com', industry: 'Productivity', size: '70+', funding: '$32M', techStack: 'Next.js, TypeScript' },
  { name: 'Tinybird', industry: 'Data', size: '90+', funding: '$37M', techStack: 'ClickHouse, Python' },
  { name: 'Postman', industry: 'DevTools', size: '1,500+', funding: '$430M', techStack: 'Node.js, React' },
  { name: 'HashiCorp', industry: 'DevOps', size: '2,000+', funding: 'Public', techStack: 'Go, React' },
  { name: 'Snyk', industry: 'Security', size: '1,500+', funding: '$849M', techStack: 'TypeScript, Go' },
  { name: 'MongoDB', industry: 'Database', size: '5,000+', funding: 'Public', techStack: 'C++, Go, Java' },
  { name: 'Elastic', industry: 'Observability', size: '3,500+', funding: 'Public', techStack: 'Java, TypeScript' },
  { name: 'Cloudflare', industry: 'Infrastructure', size: '3,800+', funding: 'Public', techStack: 'Rust, Go, TypeScript' },
  { name: 'Twilio', industry: 'Communications', size: '6,000+', funding: 'Public', techStack: 'Java, Python, React' },
  { name: 'Snowflake', industry: 'Data', size: '6,500+', funding: 'Public', techStack: 'Java, Python, C++' },
  { name: 'Databricks', industry: 'AI/ML', size: '7,000+', funding: '$3.5B', techStack: 'Scala, Python, React' },
  { name: 'Airtable', industry: 'Productivity', size: '900+', funding: '$1.36B', techStack: 'React, Node.js' },
  { name: 'Canva', industry: 'Design', size: '4,500+', funding: '$572M', techStack: 'Java, TypeScript, React' },
  { name: 'Miro', industry: 'Collaboration', size: '1,800+', funding: '$394M', techStack: 'Java, TypeScript, React' },
  { name: 'Notion', industry: 'Productivity', size: '1,500+', funding: '$343M', techStack: 'TypeScript, React' },
  { name: 'GitLab', industry: 'DevTools', size: '2,000+', funding: 'Public', techStack: 'Ruby, Go, Vue.js' },
  { name: 'Sentry', industry: 'DevTools', size: '600+', funding: '$217M', techStack: 'Python, TypeScript, React' },
  { name: 'LaunchDarkly', industry: 'DevTools', size: '500+', funding: '$321M', techStack: 'Go, React' },
  { name: 'Grafana Labs', industry: 'Observability', size: '1,200+', funding: '$394M', techStack: 'Go, TypeScript, React' },
  { name: 'Cockroach Labs', industry: 'Database', size: '500+', funding: '$633M', techStack: 'Go, TypeScript, React' },
  { name: 'Temporal', industry: 'DevTools', size: '300+', funding: '$203M', techStack: 'Go, TypeScript' },
  { name: 'Pulumi', industry: 'DevTools', size: '200+', funding: '$121M', techStack: 'Go, TypeScript, Python' },
  { name: 'Prisma', industry: 'DevTools', size: '100+', funding: '$40M', techStack: 'TypeScript, Rust' },
  { name: 'Turso', industry: 'Database', size: '50+', funding: '$29M', techStack: 'Rust, SQLite' },
  { name: 'Convex', industry: 'Database', size: '50+', funding: '$26M', techStack: 'TypeScript, Rust' },
];

const titles = [
  'CEO', 'CTO', 'COO', 'CRO', 'CFO', 'CMO',
  'VP of Engineering', 'VP of Sales', 'VP of Marketing', 'VP of Product', 'VP Revenue',
  'Head of Sales', 'Head of Growth', 'Head of Engineering', 'Head of Partnerships', 'Head of BD',
  'Director of Engineering', 'Director of Sales', 'Director of Product', 'Director of Ops',
  'Director of BD', 'Director of Marketing',
  'Sr. Director Sales', 'Sr. Director Engineering',
  'Engineering Manager', 'Product Manager', 'Sales Manager',
  'Account Executive', 'Business Development Manager', 'Growth Lead',
];

const locations = [
  'San Francisco, CA', 'New York, NY', 'London, UK', 'Berlin, Germany',
  'Austin, TX', 'Seattle, WA', 'Boston, MA', 'Toronto, Canada',
  'Los Angeles, CA', 'Chicago, IL', 'Denver, CO', 'Miami, FL',
  'Portland, OR', 'Atlanta, GA', 'Singapore', 'Sydney, Australia',
  'Amsterdam, Netherlands', 'Paris, France', 'Dublin, Ireland', 'Stockholm, Sweden',
  'Tel Aviv, Israel', 'Bangalore, India', 'Tokyo, Japan', 'Remote',
];

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateEmail(firstName, lastName, company) {
  const templates = [
    `${firstName.toLowerCase()}@${company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
    `${firstName.toLowerCase()}.${lastName.toLowerCase()}@${company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
    `${firstName[0].toLowerCase()}${lastName.toLowerCase()}@${company.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
  ];
  return randomItem(templates);
}

function generateLinkedInUrl(firstName, lastName) {
  return `linkedin.com/in/${firstName.toLowerCase()}${lastName.toLowerCase()}${Math.floor(Math.random() * 99)}`;
}

/**
 * Generate a set of realistic demo leads matching the search criteria
 */
function generateDemoLeads(query = '', titleFilter = '', industryFilter = '', count = 8) {
  const q = (query || '').toLowerCase();
  const tf = (titleFilter || '').toLowerCase();
  const inf = (industryFilter || '').toLowerCase();

  // Filter companies matching the query
  let matchingCompanies = [...companies];
  if (q) {
    matchingCompanies = companies.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.industry.toLowerCase().includes(q) ||
      c.techStack.toLowerCase().includes(q)
    );
    // If no exact match, still return results with a mix
    if (matchingCompanies.length === 0) {
      matchingCompanies = companies.slice(0, 15);
    }
  }

  if (inf) {
    const industryMatch = companies.filter(c => c.industry.toLowerCase().includes(inf));
    if (industryMatch.length > 0) matchingCompanies = industryMatch;
  }

  // Generate leads
  const leads = [];
  const usedNames = new Set();

  for (let i = 0; i < count; i++) {
    const company = randomItem(matchingCompanies);
    let firstName, lastName, fullName;

    // Ensure unique names
    do {
      firstName = randomItem(firstNames);
      lastName = randomItem(lastNames);
      fullName = `${firstName} ${lastName}`;
    } while (usedNames.has(fullName));
    usedNames.add(fullName);

    let title;
    if (tf) {
      // Match title filter
      const matchingTitles = titles.filter(t => t.toLowerCase().includes(tf));
      title = matchingTitles.length > 0 ? randomItem(matchingTitles) : randomItem(titles);
    } else {
      title = randomItem(titles);
    }

    leads.push({
      name: fullName,
      firstName,
      lastName,
      title,
      company: company.name,
      industry: company.industry,
      size: company.size,
      funding: company.funding,
      techStack: company.techStack,
      email: generateEmail(firstName, lastName, company.name),
      linkedin: generateLinkedInUrl(firstName, lastName),
      location: randomItem(locations),
      profilePicture: null,
      source: 'linkedin_search',
    });
  }

  return leads;
}

/**
 * Generate enrichment data for a "scraped" profile
 */
function generateDemoEnrichment(linkedinUrl) {
  const company = randomItem(companies);
  const firstName = randomItem(firstNames);
  const lastName = randomItem(lastNames);

  return {
    name: `${firstName} ${lastName}`,
    title: randomItem(titles),
    company: company.name,
    industry: company.industry,
    size: company.size,
    funding: company.funding,
    techStack: company.techStack,
    email: generateEmail(firstName, lastName, company.name),
    linkedin: linkedinUrl,
    location: randomItem(locations),
    source: 'linkedin_profile',
  };
}

/**
 * Generate demo company search results
 */
function generateDemoCompanies(query = '', count = 5) {
  const q = (query || '').toLowerCase();
  let matches = companies.filter(c =>
    c.name.toLowerCase().includes(q) ||
    c.industry.toLowerCase().includes(q)
  );

  if (matches.length === 0) matches = companies.slice(0, count);
  return matches.slice(0, count).map(c => ({
    ...c,
    description: `${c.name} is a ${c.industry} company with ${c.size} employees.`,
    website: `https://${c.name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
  }));
}

export { generateDemoLeads, generateDemoEnrichment, generateDemoCompanies };
