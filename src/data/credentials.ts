// Placements are verified results (29-10-26 rules + UPDATES.md). `title` and `line` are what /achievements says;
// `rank`, `of`, `event` and `note` keep the exact record.

export const placements = [
  { title: 'Won HackerRank Orchestrate', line: 'First place in an international agentic AI hackathon, October 2026, with an AI agent that finds the data a company forgot to delete.', rank: 'Winner', of: '', event: 'HackerRank Orchestrate, Oct 2026', note: 'Won with Ghost Data Still Exists, a data-deletion audit agent.', href: '/writing/hackerrank-orchestrate-october-2026/' },
  { title: 'Ranked 38th at the Amazon ML Challenge', line: 'Out of 32,000+ teams, leading a team of four on free cloud credits and one laptop. Amazon then invited me to interview for its Applied Scientist internship.', rank: '38th', of: '32,000+ teams', event: 'Amazon ML Challenge 2026', note: 'Team lead. Invited to Amazon’s Applied Scientist Intern interview.', href: '/writing/amazon-ml-challenge-2026/' },
  { title: 'Second prize, Ambient Intelligence Hackathon', line: 'For FounderOS, an AI chief of staff that founders talk to by voice. May 2026.', rank: '2nd', of: '', event: 'Ambient Intelligence Hackathon, May 2026', note: 'Prize for FounderOS, a voice-first AI chief of staff.', href: '/work/founderos/' },
  { title: '6★ on CodeChef', line: '4th in India and 28th in the world, with a rating of 2483.', rank: '4th', of: 'in India', event: 'CodeChef, 6★, rating 2483', note: '28th globally.', href: 'https://www.codechef.com/users/g26karthikk' },
  { title: 'Guardian on LeetCode', line: 'A 2,720 rating, in the top 0.06% of everyone who competes there.', rank: '2,720', of: '', event: 'LeetCode Guardian', note: 'Top 0.06%, 575 of 888,637.', href: 'https://leetcode.com/u/G26KarthikK/' },
  { title: 'Finalist, VoiceHack 2026', line: 'Reached the final of the machine learning track with Call Quality Auto-Flagger.', rank: 'Finalist', of: '', event: 'VoiceHack 2026, ML track', note: 'Top-20 finalist of 326 applicants with Call Quality Auto-Flagger.' },
] as { title: string; line: string; rank: string; of: string; event: string; note: string; href?: string }[];

/** "of 4,650" for counts, the text itself for anything else. */
export const ofText = (of: string) => (/^\d/.test(of) ? `of ${of}` : of);

/** Won or placed elsewhere (29-10-26 Professional Information, Hackathons). */
export const also = { rank: '5+', event: 'HiDevs, TRINIT, CodeCircuit and SmartBridge', note: 'Hackathons won or placed, in 24–48 hour builds.' };

// Certifications: 29-10-26/Professional Information GKK.txt, plus the previous portfolio's certifications.html
// (credential links). Curated for applied-AI hiring: six are featured, the rest sit in a collapsed list, and
// four off-topic or entry-level ones (IBM Web Development, Google IT Support, HackerRank Problem Solving,
// Cisco CCNA Introduction to Networks) are dropped. Aspire Leaders Program is an education line, not a certification.
// `logo` is a file in public/logos/ (simple-icons); `ini` draws an initials badge where none exists.
export const credly = 'https://www.credly.com/users/g26karthik';

export const issuers: { name: string; logo?: string; ini?: string; certs: { name: string; note?: string; href?: string }[] }[] = [
  {
    name: 'Microsoft', ini: 'MS',
    certs: [
      { name: 'Azure AI Apps and Agents Developer Associate', note: 'Exam AI-103' },
      { name: 'SQL AI Developer Associate', note: 'Exam DP-800: Developing AI-Enabled Database Solutions' },
      { name: 'Career Essentials in Generative AI', note: 'with LinkedIn', href: 'https://www.linkedin.com/learning/certificates/083a8c6ebaa5c94dd8948fff5e6e9d72a7a664dcf13c5ff33d26aa00aa630cbe' },
      { name: 'Orchestrating Multi-Agent Systems (Semantic Kernel)', note: 'Microsoft Learn' },
      { name: 'Developing RAG Pipelines with Azure AI Foundry', note: 'Microsoft Learn' },
      { name: 'Custom Tool Integration for AI Agents', note: 'Microsoft Learn' },
      { name: 'Azure OpenAI Service: Prompt Engineering, Document Intelligence, Vision & Speech', note: 'Microsoft Learn' },
    ],
  },
  {
    name: 'Oracle', logo: 'oracle',
    certs: [
      { name: 'OCI Generative AI Professional' },
      { name: 'OCI Developer Professional' },
      { name: 'OCI AI Foundations Associate' },
      { name: 'Associate Java Developer' },
    ],
  },
  {
    name: 'Stanford + DeepLearning.AI', ini: 'DL',
    certs: [
      { name: 'Machine Learning Specialization' },
      { name: 'Fine-Tuning Large Language Models', note: 'with Lamini', href: 'https://learn.deeplearning.ai/accomplishments/17236631-fc4c-4220-a5ae-e3e336ee1dcb' },
    ],
  },
  { name: 'Databricks', logo: 'databricks', certs: [{ name: 'Generative AI Fundamentals' }] },
  { name: 'MongoDB', logo: 'mongodb', certs: [{ name: 'Certified Associate Developer' }] },
  {
    name: 'Google', logo: 'google',
    certs: [
      { name: 'Building Real-World AI Applications with Gemini + Imagen', note: 'Cloud Skills Boost' },
      { name: 'Prompt Design in Vertex AI', note: 'Cloud Skills Boost' },
      { name: 'Full-Stack Application Development with Gemini APIs', note: 'Cloud Skills Boost' },
    ],
  },
  { name: 'AWS', ini: 'AWS', certs: [{ name: 'Generative AI: Art of the Possible' }] },
  { name: 'GitHub', logo: 'github', certs: [{ name: 'GitHub Foundations' }] },
  {
    name: 'IBM', ini: 'IBM',
    certs: [
      { name: 'DevOps and Software Engineering Specialization', note: 'Coursera', href: 'https://www.coursera.org/account/accomplishments/specialization/SRKQ4B85PSEU' },
      { name: 'Reinforcement Learning & Deep Learning Essentials', href: 'https://courses.cognitiveclass.ai/certificates/dcd99f780cdd43589a2ae0568cc681a9' },
    ],
  },
  { name: 'Hugging Face', logo: 'huggingface', certs: [{ name: 'NLP Course' }] },
];

/** The six that matter most for applied-AI roles: [issuer, certificate], each an entry in `issuers`. */
export const featuredCerts: [string, string][] = [
  ['Microsoft', 'Azure AI Apps and Agents Developer Associate'],
  ['Microsoft', 'SQL AI Developer Associate'],
  ['Oracle', 'OCI Generative AI Professional'],
  ['Stanford + DeepLearning.AI', 'Machine Learning Specialization'],
  ['Stanford + DeepLearning.AI', 'Fine-Tuning Large Language Models'],
  ['Databricks', 'Generative AI Fundamentals'],
];

export const certCount = issuers.reduce((n, i) => n + i.certs.length, 0);
