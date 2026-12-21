// Single source for identity, links and headline proof. Every number here is
// copied from 29-10-26/, UPDATES.md or the master CV in sources/ (verified 2026-12-22); scripts/audit-content.mjs checks them.

export const profile = {
  name: 'G. Karthik Koundinya',
  role: 'AI Engineer and Researcher',
  location: 'Hyderabad, India',
  email: 'Karthikofficialmain@gmail.com',
  phone: '+91 82476 97251', // published with Karthik's consent, for recruiters
  tel: '+918247697251',
  line: 'I build AI systems that hold up on data they have never seen, and I research how LLMs and quantum models behave.',
  description:
    'AI engineer and researcher in Hyderabad. 1st of 4,650 at HackerRank Orchestrate (Oct 2026), 38th of 32,000+ teams at the Amazon ML Challenge 2026, three first-author papers on quantum ML, LLM quantization and coding-agent security, and 106 open-source contributions (102 merged PRs across 64 projects including PyTorch, Ruff, pandas and mem0, plus 4 fixes maintainers landed with credit).',
};

export const links = {
  github: 'https://github.com/G26karthik',
  linkedin: 'https://www.linkedin.com/in/g-karthik26',
  leetcode: 'https://leetcode.com/u/G26KarthikK/',
  codechef: 'https://www.codechef.com/users/g26karthikk',
};

export const socials = [
  { label: 'GitHub', href: links.github },
  { label: 'LinkedIn', href: links.linkedin },
  { label: 'LeetCode', href: links.leetcode },
  { label: 'CodeChef', href: links.codechef },
];

/** Headline results, most impressive first. */
export const proof = [
  { value: '1st', of: 'of 4,650', label: 'HackerRank Orchestrate, Oct 2026', note: '~50,000 registered' },
  { value: '38th', of: 'of 32,000+ teams', label: 'Amazon ML Challenge 2026', note: 'team lead' },
  { value: '106', of: 'open-source contributions', label: '102 merged PRs (PyTorch, Ruff, pandas, mem0 +60 more) + 4 credited fixes', note: '557K+ combined stars' },
  { value: '3', of: 'first-author papers', label: 'Quantum ML, LLM quantization, agent security', note: 'Submitted or in revision' },
];

/** What I'm doing right now. */
export const now = 'Ranked 1st of 4,650 at HackerRank Orchestrate (Oct 2026) with Ghost Data Still Exists, just submitted my quantum neural collapse paper to Expert Systems with Applications (Elsevier), with a quantization paper under review at RAIT 2027, and looking for applied AI and ML roles.';

export const about = [
  'I build AI systems end to end: agents, retrieval, ranking models and the infrastructure under them. I came to it as an engineer first, with a production model served on a website used by 5K+ people a day, a marketplace shipped as the only full-stack engineer, and fixes merged into PyTorch, pandas and mem0.',
  'Research is the other half. My first-author work covers quantum ML, low-bit quantization of Indic LLMs and leakage in coding agents. I write the hypothesis and the threshold down before I run the experiment, so the result means something when it comes in.',
];
