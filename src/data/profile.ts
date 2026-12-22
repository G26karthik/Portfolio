// Single source for identity, links and headline proof. Every number here is
// copied from 29-10-26/, UPDATES.md or the master CV in sources/ (verified 2026-12-22); scripts/audit-content.mjs checks them.

export const profile = {
  name: 'G. Karthik Koundinya',
  role: 'AI Engineer',
  location: 'Hyderabad, India',
  email: 'karthikofficialmain@gmail.com',
  phone: '+91 82476 97251', // published with Karthik's consent, for recruiters
  tel: '+918247697251',
  intro: 'AI engineer and final-year student in Hyderabad.',
  line: 'I build AI agents and machine learning systems that run in real products.',
  description:
    'AI engineer and final-year student in Hyderabad. Winner of HackerRank Orchestrate, an international agentic AI hackathon. First author of three research papers, with open source contributions merged into PyTorch, Ruff and pandas.',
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
  { value: 'Winner', of: 'of HackerRank Orchestrate', label: 'an international agentic AI hackathon', note: 'October 2026' },
  { value: '38th', of: 'of 32,000+ teams', label: 'Amazon ML Challenge 2026', note: 'team lead' },
  { value: '106', of: 'open-source contributions', label: '102 merged into PyTorch, Ruff, pandas, mem0 and 60 more projects, 4 credited by maintainers', note: '557K+ combined stars' },
  { value: '3', of: 'first-author papers', label: 'Quantum ML, LLM quantization, agent security', note: 'One accepted at IEEE RAIT 2027' },
];

/** What I'm doing right now. */
export const now = 'Just won HackerRank Orchestrate, an international agentic AI hackathon, with Ghost Data Still Exists. My paper on compressing Indic language models was accepted at IEEE RAIT 2027, and I am looking for applied AI and ML roles.';

export const about = [
  'I build AI systems end to end: the agents, the retrieval, the models, and the infrastructure underneath. I came to it as an engineer first, with machine learning models live on a website used by 5K+ people a day, a marketplace built as the only full-stack engineer, and fixes merged into PyTorch, pandas and mem0.',
  'Research is the other half. I write down the hypothesis and the threshold before I run the experiment, so the result means something when it comes in. My first-author papers cover quantum machine learning, low-bit quantization of Indic language models, and data leaking from coding agents.',
];
