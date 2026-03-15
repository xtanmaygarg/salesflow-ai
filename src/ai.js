// ================================================
// AI Simulation — mock AI responses with delays
// ================================================

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ---- Enrich Lead ----
export async function enrichLead(lead) {
  await delay(randomBetween(600, 1200));

  const industries = ['SaaS', 'Fintech', 'AI/ML', 'DevTools', 'Security', 'Data', 'E-commerce', 'HealthTech'];
  const techStacks = [
    'React, Node.js, PostgreSQL',
    'Python, Django, Redis',
    'Go, gRPC, Kubernetes',
    'TypeScript, Next.js, Prisma',
    'Java, Spring Boot, Kafka',
    'Rust, WebAssembly, React',
  ];

  return {
    industry: lead.industry || industries[randomBetween(0, industries.length - 1)],
    size: lead.size || `${randomBetween(50, 5000)}+`,
    funding: lead.funding || `$${randomBetween(10, 500)}M`,
    techStack: lead.techStack || techStacks[randomBetween(0, techStacks.length - 1)],
    status: 'enriched',
  };
}

// ---- Score Lead ----
export async function scoreLead(lead) {
  await delay(randomBetween(400, 900));

  const factors = [];
  let score = 50;

  // Title seniority
  const title = (lead.title || '').toLowerCase();
  if (title.includes('ceo') || title.includes('cto') || title.includes('cro')) {
    score += 18; factors.push('C-suite executive (+18)');
  } else if (title.includes('vp') || title.includes('head')) {
    score += 14; factors.push('VP/Head level (+14)');
  } else if (title.includes('director')) {
    score += 10; factors.push('Director level (+10)');
  }

  // Company size
  const sizeStr = lead.size || '';
  const sizeNum = parseInt(sizeStr.replace(/[^0-9]/g, '') || '0');
  if (sizeNum >= 1000) { score += 12; factors.push('Enterprise company (+12)'); }
  else if (sizeNum >= 200) { score += 8; factors.push('Mid-market company (+8)'); }
  else { score += 4; factors.push('Growth-stage company (+4)'); }

  // Funding
  const fundStr = lead.funding || '';
  const fundNum = parseInt(fundStr.replace(/[^0-9]/g, '') || '0');
  if (fundNum >= 200 || fundStr === 'Public') { score += 10; factors.push('Strong funding position (+10)'); }
  else if (fundNum >= 50) { score += 6; factors.push('Well-funded (+6)'); }

  // Industry fit
  const highFitIndustries = ['fintech', 'ai/ml', 'saas', 'devtools', 'data'];
  if (highFitIndustries.some(i => (lead.industry || '').toLowerCase().includes(i))) {
    score += 8; factors.push('High ICP industry fit (+8)');
  }

  // Add slight randomness
  score += randomBetween(-5, 5);
  score = Math.max(20, Math.min(99, score));

  return {
    score,
    reasons: factors,
    status: 'scored',
  };
}

// ---- Generate Message ----
const messageTemplates = {
  professional: [
    (l) => `Hi ${l.name.split(' ')[0]},\n\nI came across ${l.company} and was impressed by what your team is building in the ${l.industry || 'technology'} space. Your role as ${l.title} puts you at the center of some important decisions.\n\nWe help companies like ${l.company} accelerate their outbound pipeline by 3x using AI-driven lead scoring and personalized outreach.\n\nGiven your team size of ${l.size || '100+'} employees and your growth trajectory, I believe there's a strong fit.\n\nWould you be open to a 15-minute call this week to explore how we could help?\n\nBest regards,\nJane Doe\nSalesFlow AI`,
    (l) => `Dear ${l.name.split(' ')[0]},\n\nI've been following ${l.company}'s growth in the ${l.industry || 'tech'} sector — congratulations on the momentum.\n\nAt SalesFlow AI, we specialize in helping high-growth teams like yours automate lead generation while maintaining personalization at scale. Our platform has helped similar companies reduce time-to-meeting by 60%.\n\nI'd love to share some insights specific to ${l.company}. Would a brief call work this week?\n\nWarm regards,\nJane Doe\nSalesFlow AI`,
  ],
  casual: [
    (l) => `Hey ${l.name.split(' ')[0]}! 👋\n\nBig fan of what ${l.company} is doing in the ${l.industry || 'tech'} space.\n\nQuick thought — we've been helping teams like yours book 3x more meetings using AI-powered outreach. No spammy stuff, just genuinely useful.\n\nWould love to show you in 15 mins. Any chance you're free this week?\n\nCheers,\nJane`,
    (l) => `Hi ${l.name.split(' ')[0]} 😊\n\nJust saw ${l.company}'s latest news — super cool stuff!\n\nI work at SalesFlow AI and we help ${l.industry || 'tech'} companies scale outbound without the grunt work. Think: AI that actually writes messages people respond to.\n\nWorth a quick chat? Promise it won't be a sales pitch 😄\n\n— Jane`,
  ],
  bold: [
    (l) => `${l.name.split(' ')[0]}, here's a bold claim:\n\nOur AI has helped companies in ${l.industry || 'your space'} book 40% more meetings in their first month.\n\nI know that sounds aggressive, but ${l.company}'s profile (${l.size || '100+'} employees, ${l.funding || 'well-funded'}, ${l.techStack || 'modern stack'}) is exactly the type of company where we see the biggest impact.\n\nI can prove it in 15 minutes. When works?\n\n— Jane Doe, SalesFlow AI`,
    (l) => `${l.name.split(' ')[0]},\n\nI'll keep this direct:\n\n→ Your team is growing fast (${l.size || '100+'} people)\n→ ${l.industry || 'Your industry'} is exploding with competition\n→ Every day without AI-powered outreach = missed deals\n\nWe built SalesFlow AI specifically for companies like ${l.company}. One call, 15 min, and you'll see why 200+ sales teams switched.\n\nWhen are you free?\n\nJane Doe`,
  ],
};

export async function generateMessage(lead, tone = 'professional') {
  await delay(randomBetween(300, 600));

  const templates = messageTemplates[tone] || messageTemplates.professional;
  const template = templates[randomBetween(0, templates.length - 1)];
  const message = template(lead);

  return message;
}

// ---- Classify Reply ----
const classificationPatterns = [
  { keywords: ['meet', 'call', 'schedule', 'calendar', 'book', 'slot', 'available', 'free this week', 'let\'s connect', 'demo'], label: 'Meeting Request', color: 'var(--accent-green)', icon: '📅' },
  { keywords: ['interest', 'tell me more', 'sounds good', 'curious', 'would love', 'great', 'definitely', 'yes', 'sure', 'intrigued'], label: 'Interested', color: 'var(--accent-blue)', icon: '👍' },
  { keywords: ['not interest', 'no thank', 'pass', 'not a fit', 'unsubscribe', 'remove', 'stop', 'don\'t contact', 'not for us'], label: 'Not Interested', color: 'var(--accent-rose)', icon: '👎' },
  { keywords: ['out of office', 'ooo', 'vacation', 'away', 'return', 'back on', 'auto-reply', 'automatic reply', 'limited access'], label: 'Out of Office', color: 'var(--accent-amber)', icon: '✈️' },
  { keywords: ['forward', 'colleague', 'someone else', 'better person', 'right person', 'cc\'d', 'connect you with', 'introduction'], label: 'Referral', color: 'var(--accent-violet)', icon: '🔀' },
];

export async function classifyReply(text) {
  await delay(randomBetween(500, 1000));

  const lower = text.toLowerCase();
  let bestMatch = { label: 'Interested', color: 'var(--accent-blue)', icon: '🤔', confidence: 62 };
  let maxHits = 0;

  for (const pattern of classificationPatterns) {
    const hits = pattern.keywords.filter(kw => lower.includes(kw)).length;
    if (hits > maxHits) {
      maxHits = hits;
      bestMatch = {
        label: pattern.label,
        color: pattern.color,
        icon: pattern.icon,
        confidence: Math.min(98, 60 + hits * 12 + randomBetween(0, 8)),
      };
    }
  }

  return bestMatch;
}

// ---- Typing effect utility ----
export function typeText(element, text, speed = 18) {
  return new Promise(resolve => {
    let i = 0;
    element.textContent = '';
    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor';
    element.appendChild(cursor);

    const interval = setInterval(() => {
      if (i < text.length) {
        // Insert char before cursor
        const charNode = document.createTextNode(text[i]);
        element.insertBefore(charNode, cursor);
        i++;
        // Auto-scroll
        element.scrollTop = element.scrollHeight;
      } else {
        clearInterval(interval);
        cursor.remove();
        resolve();
      }
    }, speed);
  });
}
