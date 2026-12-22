// From 29-10-26/Professional Information GKK.txt. RamanIQ bullets are verbatim by rule.

export interface Job {
  role: string; org: string; note?: string; href?: string; when: string; title: string;
  /** A finished role tells the whole story. A current one has only the title and points. */
  why?: string; built?: string; result?: string; points: string[]; stack: string;
}

export const experience: Job[] = [
  {
    role: 'AI Research Engineer',
    org: 'Generic Insight',
    note: 'on contract',
    when: 'Nov 2026 – now',
    title: 'I am currently researching and building AI knowledge assistants for venture capital firms.',
    points: [
      'Designing knowledge bases that AI agents can search, combining document search (RAG), several agents working together and ordinary database lookups.',
      'Refining how the assistants find and use information, so their answers stay relevant.',
      'Building the Python API connections and data pipelines that feed them.',
    ],
    stack: 'Python · RAG · agent orchestration · structured data retrieval',
  },
  {
    role: 'Research Intern',
    org: 'IIT (ISM) Dhanbad',
    when: 'Oct 2026 – now',
    title: 'I am currently researching quantum circuits, the programs that quantum computers run, with Prof. Partha Pratim Roy.',
    points: [],
    stack: '',
  },
  {
    role: 'AI Engineer Intern',
    org: 'RamanIQ',
    note: 'AI startup',
    when: 'Aug – Oct 2026',
    title: 'I built an internal autonomous system that reviews whole batches of research papers in parallel.',
    why: 'A paper can claim anything. Reviewers rarely have time to run its experiments again.',
    built: 'A system called REFEREE. Give it a batch of papers and a team of AI agents works on them at the same time: they read each paper, list its main claims, run a test for each claim and write a two-page report for the reviewer. Every verdict links to the recorded run behind it, and the final decision stays with a person.',
    result: 'About 87% accuracy on reproduction evaluations. I also sorted 36K+ papers from seven conferences, including NeurIPS and ICML, down to 380+ whose results can be re-run on a single graphics card.',
    points: [
      'Built REFEREE, an autonomous research-review product combining multi-agent orchestration and deterministic pipelines for paper analysis, experiment execution and evidence-backed verdicts, reaching ~87% accuracy on reproduction evaluations, with 185 kernel tests guarding its trust rules.',
      'Built a pipeline that collected and triaged 36K+ research papers from seven venues (including NeurIPS, ICML, ICLR, CVPR and ACL) and curated 380+ compute-feasible reproduction candidates that run on one consumer GPU, benchmarking selected findings against Hugging Face reproduction reports.',
      'Built data connectors, interface improvements and backend features for the Polymath platform and a pharma-IP product, with 12 contributions merged.',
    ],
    stack: 'Python · multi-agent orchestration · Docker · FastAPI · React · Next.js · Postgres',
  },
  {
    role: 'Tech Intern',
    org: 'Hecta Proptech',
    note: 'property technology company',
    when: 'Jun – Jul 2026',
    title: 'I trained and deployed three machine learning models on the company’s website, where they serve 5,000+ people a day.',
    why: 'When a loan goes unpaid, a bank can put the property up for auction. It publishes a notice first, but not every notice ends in an auction, and people had to go through them by hand.',
    built: 'One model, trained on 175K+ past notices, picks out the ones likely to reach auction, so reviewers only look at those. Two more predict whether a property will be auctioned again. I also built the AI part of their web scraper: when no ready-made script fits a site, Gemini writes the configuration for it.',
    result: '80% less manual review, and about 80% less data collected by hand.',
    points: [
      'Built a machine learning model that predicts which bank auction notices will reach auction, so reviewers can concentrate on the ones it flags: 84.3% ROC-AUC on notices later than any it trained on, and 80% less manual review.',
      'The model is a CatBoost classifier with calibrated probabilities, trained on 175K+ notices using bank, city, notice stage, dues, dates, past conversion rates and text embeddings.',
      'Took it to production: it is served through a Flask REST API on the company website used by 5K+ people a day.',
      'Built property re-auction models, from a CatBoost Cox survival model (0.79 C-index) to a CatBoost + LightGBM ensemble trained on 28,822 auction events across 13,222 properties, with a Flask inference API.',
      'Built the entire agentic layer of an AI scraper (LangGraph, Playwright, FastAPI, Celery): when no ready-made script fits a site, the agent has Gemini write the scraper configuration. With an automated, tested pipeline around it, manual data-collection effort fell by about 80%.',
      'Architected the initial hybrid RAG retrieval platform.',
    ],
    stack: 'Python · CatBoost · LightGBM · BGE embeddings · Flask · FastAPI · Celery · LangGraph · Playwright · hybrid RAG · Docker',
  },
  {
    role: 'Full Stack Engineering Intern',
    org: 'chkchk',
    note: 'hiring marketplace for artists',
    href: 'https://chkchk.ai',
    when: 'Jan – Apr 2026',
    title: 'I built a hiring marketplace app for the entertainment industry, as its only full-stack engineer.',
    why: 'Artists need somewhere to show their work and find paid gigs. Agencies need somewhere to post those gigs and hire.',
    built: 'The website and the Android app, from concept to ready to launch: portfolios, gig posts, applications and hiring, the database and its access rules, and the servers. I wrote 66 of the 74 commits.',
    result: 'About 50% fewer database calls and about 30% lower latency.',
    points: [
      'Sole full-stack engineer, reporting to the CTO, on a marketplace where artists show their work and apply to gigs, and agencies post gigs and run hiring. Took it from concept to a deployment-ready platform and wrote 66 of the 74 commits.',
      'Cut database calls by about 50%: merged two-step lookups into single join count queries and stopped reading rows back after inserts. This also lowered the Supabase (PostgreSQL) bill.',
      'Cut latency by about 30%: ran independent queries in parallel and fetched only the columns each page used. Loading skeletons and AVIF/WebP images also made pages feel faster.',
      'Set up Row Level Security in PostgreSQL, deployed with PM2 and nginx, shipped the Android app (Capacitor 8) with deep links and back-button handling, and led the rebrand from Panzee to chkchk.',
    ],
    stack: 'Next.js 16 · React 19 · TypeScript · Supabase · AWS EC2 · Flutter · Capacitor',
  },
];

/** URL fragment for a role card: /experience#ramaniq */
export const anchor = (org: string) => org.toLowerCase().replace(/\W+/g, '-');

export const education = {
  extra: 'Aspire Leaders Program, Aspire Institute (founded at Harvard University), 2025.',
  degree: 'B.Tech, Computer Science Engineering',
  school: 'Geethanjali College of Engineering and Technology, Hyderabad',
  when: '2023 – 2027',
  scores: 'GRE 335/340 (Quantitative 170/170) · TOEFL iBT 5.0/6 (CEFR C1)',
  coursework: 'Data Structures & Algorithms · Operating Systems · Database Management Systems · Computer Networks · Object-Oriented Programming · Discrete Mathematics · Software Engineering · Theory of Computation · Computer Architecture · Linear Algebra & Probability · Design & Analysis of Algorithms · Artificial Intelligence · Statistics for Machine Learning',
};
