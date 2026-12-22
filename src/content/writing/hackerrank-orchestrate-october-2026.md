---
title: "Proving deleted data is gone: the agent that won HackerRank Orchestrate"
description: "An AI agent that audits 518 deletion requests through read-only tools, and the deterministic gate that decides what ships."
date: 2026-12-07
minutes: 14
og: orchestrate
next: { href: "/projects", label: "All projects" }
skills: ["Agent architecture", "Tool-calling agents", "Deterministic verification gates", "Identity resolution", "Point-in-time state reconstruction", "Offline evaluation", "Bounded LLM execution", "Replayable model caches", "Building with Codex"]
---

In October I won HackerRank Orchestrate, a 24-hour hackathon for building AI agents, finishing first among 4,650 ranked participants from more than 50,000 registrations. The task was a privacy problem with real stakes: a company has 518 requests from people who asked it to delete their data. For each one, prove whether the deletion actually happened, and if it didn't, write the exact plan to finish it.

I built an agent that investigates each request through read-only tools, and a deterministic gate that checks every plan before it ships. The entry scored 88.6 out of 100, with 28.8 out of 30 on output accuracy and 25.8 out of 30 in the AI judge's interview. The design rule behind it:

> Code owns every fact, the model owns the investigation, and nothing reaches the output until code has checked the model's work.

At a glance:

- 518 requests audited, and every one answered.
- 503 of 518 plans right on the agent's first submission; the other 15 fixed after the gate's feedback, with zero fallbacks.
- 29 of 32 public sample cases exactly right, with no extra steps.
- 63 tests, and a full run that replays offline, with no API key, to the same bytes.

## The competition, and the column I kept losing

Orchestrate gives you a problem at 6 p.m. and 24 hours. You submit four things: your code, your agent's output, the transcript of how you worked with your AI coding tools, and a 30-minute voice interview in which an AI judge questions your design. Code, output and interview are worth 30 points each; the transcript is worth 10.

I had entered every edition since May:

| Edition | Rank | Output /30 | Code /30 | Interview /30 | Transcript /10 | Total |
|---|---|---|---|---|---|---|
| May | 12th of 1,343 | 22.5 | 23.7 | 21.6 | 3.8 | 71.6 |
| August | 20th of 1,982 | 18.3 | 25.8 | 24.6 | 9.6 | 78.3 |
| September | 64th of 3,062 | 11.4 | 24.3 | 24.3 | 9.8 | 69.8 |
| October | **1st of 4,650** | **28.8** | 25.2 | **25.8** | 8.8 | **88.6** |

Before October I lined up my earlier scores against each edition's winner. The gap was the output, and it was growing: 0.3 points behind the winner in May, 4.8 in August, 7.5 in September. My code and interview scores were already close to the top; output accuracy was the part to fix.

<figure class="fig">
<svg viewBox="0 0 360 236" role="img" aria-labelledby="os-t"><title id="os-t">Output score out of 30 in four editions: 22.5, 18.3, 11.4 and then 28.8 in October</title><text class="s lb" x="10" y="22">May: 12th of 1,343</text><rect class="bar" x="10" y="30" width="180" height="14" rx="3"/><text class="t vl" x="198" y="42">22.5</text><text class="s lb" x="10" y="70">August: 20th of 1,982</text><rect class="bar" x="10" y="78" width="146" height="14" rx="3"/><text class="t vl" x="164" y="90">18.3</text><text class="s lb" x="10" y="118">September: 64th of 3,062</text><rect class="bar bad" x="10" y="126" width="91" height="14" rx="3"/><text class="t vl bad" x="109" y="138">11.4</text><text class="s lb" x="10" y="166">October: 1st of 4,650</text><rect class="bar hl" x="10" y="174" width="230" height="14" rx="3"/><text class="t vl hl" x="248" y="186">28.8</text><text class="s" x="10" y="222">A full bar would be 30, the output share of 100 points.</text></svg>
<figcaption>Output accuracy was the one column I kept losing. In October it became the strongest part of the entry.</figcaption>
</figure>

September's feedback made the cause concrete. My agent produced plans whose fields were each well formed but didn't add up to one decision. So I went into October with two rules. Make one decision per case and derive every output field from it. And measure exact correctness before anything else.

## The problem: data that outlives its deletion

October's challenge was called Ghost Data Still Exists. A fictional shop's deletion workflow claimed a status for every request: complete, partially complete or not started. The agent had to establish what was actually true at the moment of the audit. Where data survived, it had to produce an ordered plan of findings, remediation and verification: which records to report, which to delete, redact or anonymize, which sync to switch off, which backup to block, and how to prove each step afterwards. Some records had to be kept, because policy required them.

The evidence came as SQL snapshots, JSON exports, six log formats, PDFs and screenshots of admin consoles. One person could appear under a current email, an old email, a phone number, a user ID, or the hash of an email they had stopped using months earlier.

<figure class="fig">
<svg viewBox="0 0 360 306" role="img" aria-labelledby="gd-t"><title id="gd-t">A deletion the dashboards called complete, with copies still present in four systems and a sync job that could restore the account</title><g class="hl"><rect class="bx" x="10" y="10" width="340" height="60" rx="8"/><text class="t" x="24" y="35">Account service: deleted</text><text class="s" x="24" y="55">Workflow says SUCCESS. Dashboard says COMPLETE.</text></g><text class="s" x="10" y="96">Still there at the audit cutoff</text><rect class="bx" x="10" y="106" width="166" height="56" rx="8"/><rect class="bar bad" x="22" y="120" width="10" height="10" rx="2"/><text class="lb" x="40" y="129">Read replica</text><text class="s" x="22" y="150">one copy survived</text><rect class="bx" x="184" y="106" width="166" height="56" rx="8"/><rect class="bar bad" x="196" y="120" width="10" height="10" rx="2"/><text class="lb" x="214" y="129">Support attachment</text><text class="s" x="196" y="150">email inside a PDF</text><rect class="bx" x="10" y="170" width="166" height="56" rx="8"/><rect class="bar bad" x="22" y="184" width="10" height="10" rx="2"/><text class="lb" x="40" y="193">Analytics profile</text><text class="s" x="22" y="214">still identifiable</text><rect class="bx" x="184" y="170" width="166" height="56" rx="8"/><rect class="bar bad" x="196" y="184" width="10" height="10" rx="2"/><text class="lb" x="214" y="193">Backup</text><text class="s" x="196" y="214">restore still allowed</text><rect class="bx dash" x="10" y="240" width="330" height="56" rx="8"/><text class="t" x="24" y="263">Sync job, still enabled</text><text class="s" x="24" y="283">can write the account back</text><path class="ar" d="M342 268h12V40h-2m4 -4l-4 4l4 4"/></svg>
<figcaption>The kind of case the agent had to catch: every dashboard says the deletion finished, copies survive in four places, and an enabled sync can bring the account back.</figcaption>
</figure>

By the end, the system rested on seven invariants:

1. A fact counts only if it was captured and recorded at or before the audit time. A record that turns up two days later proves nothing about the audit.
2. A workflow's SUCCESS is a claim. Only a readback of the record itself is evidence.
3. A person is a set of identifiers, including old emails and their hashes.
4. One decision per case drives the status and every step.
5. Every request gets an answer.
6. Nothing reaches the output without passing a deterministic check.
7. The whole run is reproducible offline.

## Iteration 1: the model as investigator

I started where most agent builders would. The model was the investigator: it searched the evidence, read records, decided who owned them, worked out their state, applied the policy and wrote the plan. Code wrapped it in guards. A record could only be used if the model could show where it came from, and when the model wasn't sure, the case abstained.

I measured every stage on 24 of the 32 public sample cases and kept the other 8 aside. Component metrics climbed steadily. The share of records whose state the model read correctly went from 14 of 23 to 22 of 23. Exact, fully correct answers didn't move. I moved to a powerful reasoning model at high effort, and the exact answers still didn't move.

That told me where the problem was. At 3:53 a.m. I paused the run and wrote:

> Bigger model and higher effort changed nothing, so the model isn't the bottleneck, the design is.

The data was synthetic and exact: identifiers, resource IDs, timestamps, SQL rows, log fields. Linking a record to a person, rebuilding its state at the audit time, applying the policy and ordering the steps are joins and lookups. A model doing them case by case will occasionally attach a record to the wrong person, and in an exact-match task one wrong record makes the whole answer wrong. The abstain rule made it worse: an abstained case scores nothing, so caution was costing more than mistakes.

## Iteration 2: split the work by what it needs

The redesign assigned each kind of work to the component that could do it reliably.

| Work | Owner | Why |
|---|---|---|
| Parsing SQL, JSON, logs and PDFs | Code | The formats are fixed, and a parser can be tested |
| Resolving a person across identifiers | Code | Exact matches on emails, phones and hashes |
| Each record's state at the audit time | Code | Timestamp comparisons |
| Applying the deletion policy | Code | An explicit table I can explain line by line |
| Ordering and numbering the steps | Code | The output contract defines the order |
| Reading what a request actually asks for | Model | Free text, written many different ways |
| Reading admin-console screenshots | Model | Images |

Every source was parsed into a single table of observations, each with its file, capture time, record time, system, fields and link tokens. Everything downstream reads that table. Within about an hour the new engine produced all 518 answers. On the 32 public samples it got 18 exactly right and every status right.

<figure class="fig">
<svg viewBox="0 0 360 190" role="img" aria-labelledby="dd-t"><title id="dd-t">Exactly correct sample answers by design: 0 of 24 for the model-first investigator, 18 of 32 and then 29 of 32 for the code engine</title><text class="s lb" x="10" y="22">Iteration 1: model as investigator</text><rect class="bar bad" x="10" y="30" width="3" height="14" rx="1"/><text class="t vl bad" x="21" y="42">0 of 24</text><text class="s lb" x="10" y="70">Iteration 2: code engine, first run</text><rect class="bar" x="10" y="78" width="169" height="14" rx="3"/><text class="t vl" x="187" y="90">18 of 32</text><text class="s lb" x="10" y="118">Iteration 2: with ownership resolution</text><rect class="bar hl" x="10" y="126" width="272" height="14" rx="3"/><text class="t vl hl" x="290" y="138">29 of 32</text><text class="s" x="10" y="166">Exactly correct answers on the public samples.</text><text class="s" x="10" y="182">The first row covers the 24 used for development.</text></svg>
<figcaption>The public samples under two designs. Within about an hour, the code engine reached exact answers a stronger model never did.</figcaption>
</figure>

### Ownership without identifiers

Most of the remaining misses had one cause. A deleted account no longer carries an email, and an anonymized analytics row carries no identifier at all, so nothing in those records says whose they were.

I handled it as an investigation. Each idea was written down as a hypothesis, checked against the data with counts, and only then allowed into code. The first version of my main hypothesis assumed exactly one candidate per case, and it failed: 16 of the 24 generated sample cases had more than one. Narrower versions held, and the samples went from 18 to 29 of 32 exactly correct with zero extra steps. The last three expect records the supplied evidence never links to the person, which I confirmed by searching the whole dataset.

Some cases can't be separated by any honest system. Two requests reported at the same second, with the same status and nothing linking either person to either set of records, are a coin toss. I resolved them with a named, deterministic tie-break, listed all 29 such cases in the report, and claimed none of them as proven.

## Iteration 3: the engine becomes the agent's toolset

By 7 a.m. the answers were strong, and the system had become, in my notes from that hour, "a deterministic pipeline with two model calls bolted on." Orchestrate is a competition about building agents, and handing the exact work back to the model would undo everything iteration 2 fixed. So I changed the relationship between the two. The agent investigates, and the engine becomes both its toolset and its auditor.

<figure class="fig">
<svg viewBox="0 0 360 450" role="img" aria-labelledby="ag-t"><title id="ag-t">The final architecture: a code fact engine, a model agent that reads facts through tools and writes its own plan, and a code gate that checks the plan before anything reaches the output</title><g><rect class="bx" x="10" y="10" width="340" height="74" rx="8"/><text class="t" x="24" y="34">Evidence</text><text class="s" x="24" y="54">SQL, JSON, six log formats,</text><text class="s" x="24" y="71">PDFs and screenshots</text></g><path class="ar" d="M180 86v10m-4 -4l4 4l4 -4"/><g><rect class="bx" x="10" y="100" width="340" height="74" rx="8"/><text class="t" x="24" y="124">Fact engine (code)</text><text class="s" x="24" y="144">who the person is, each record's state</text><text class="s" x="24" y="161">at the cutoff, the policy table</text></g><path class="ar" d="M180 176v10m-4 -4l4 4l4 -4"/><g class="hl"><rect class="bx" x="10" y="190" width="340" height="74" rx="8"/><text class="t" x="24" y="214">Agent (model)</text><text class="s" x="24" y="234">reads facts through read-only tools,</text><text class="s" x="24" y="251">looks up policy, writes its own plan</text></g><path class="ar" d="M180 266v10m-4 -4l4 4l4 -4"/><g><rect class="bx" x="10" y="280" width="340" height="74" rx="8"/><text class="t" x="24" y="304">Gate (code)</text><text class="s" x="24" y="324">compares with a plan it never shows;</text><text class="s" x="24" y="341">a mismatch sends back a diff</text></g><path class="ar" d="M352 317h4V227h-2m4 -4l-4 4l4 4"/><path class="ar" d="M180 356v10m-4 -4l4 4l4 -4"/><g class="hl"><rect class="bx" x="10" y="370" width="340" height="74" rx="8"/><text class="t" x="24" y="394">output.csv</text><text class="s" x="24" y="414">518 rows; only plans the gate</text><text class="s" x="24" y="431">accepted, or a flagged fallback</text></g></svg>
<figcaption>The model decides what goes into each plan. Code decides what counts as a fact and what is allowed to ship.</figcaption>
</figure>

The agent works through read-only tools: classify the request, resolve the person, find linked records, read a record's state at the cutoff, inspect the original evidence and look up the policy for a category and state. It can't write a row. It assembles a plan and submits it, and the gate compares it with a plan the engine computed privately. A match ships. A mismatch returns a diff, resource by resource and operation by operation, and the agent gets two more attempts before the engine's row ships with a fallback flag.

Each guarantee the system makes maps to a specific mechanism:

| Guarantee | Mechanism |
|---|---|
| The agent can't cite evidence it never saw | The gate refuses any citation that didn't come back from a tool call |
| Nothing unchecked ships | Every plan is compared with a private canonical plan |
| Corrections are bounded | Two resubmissions, then a flagged fallback |
| A run can't run away | A hard spending cap, a per-case tool-call cap and per-call timeouts |
| Provider failures stay contained | Bounded retries and a circuit breaker |
| Results are reproducible | A request-hash cache that replays the full run offline |

## Verifying the verifier

The first version of this agent agreed with the engine on all 518 cases, and the gate never sent a single plan back. A perfect number at that stage deserves suspicion, so before trusting it I read the tool code. One tool, `draft_plan`, handed the model the engine's finished row, and the prompt told it to submit that. The agreement was real and meaningless: the agent was confirming an answer it had been given.

I removed `draft_plan` and replaced it with `policy_lookup`. Given a record category and a state, it returns only the operations the policy allows. It returns no resource IDs and no plan. The agent now had to decide for itself which records mattered, what to do with each and which evidence to cite.

Before running the new version, I wrote down what it had to meet to replace the old one: an identical output file, the samples still at 29 of 32 with no extra steps, every test passing, at least 85% agreement on first submission, at most 2% fallbacks, and a clean offline replay. If any condition failed, the frozen version would ship.

Every condition held. 503 of 518 plans matched on first submission. The other 15 had wrong citations, 12 of them with the wrong status as well, and the agent fixed all 15 after reading the gate's diff, with zero fallbacks. The full run made 5,190 model calls across eight workers in about 20 minutes.

<figure class="fig">
<svg viewBox="0 0 360 190" role="img" aria-labelledby="cl-t"><title id="cl-t">Plans matching the gate: 518 of 518 when the model was handed the answer, 503 of 518 on first submission when it built the plan itself, 518 of 518 after the diff</title><text class="s lb" x="10" y="22">First agent, handed the engine's answer</text><rect class="bx dash" x="10" y="30" width="260" height="14" rx="3"/><text class="t vl" x="278" y="42">518</text><text class="s lb" x="10" y="70">Final agent, first submission</text><rect class="bar hl" x="10" y="78" width="252" height="14" rx="3"/><text class="t vl hl" x="270" y="90">503</text><text class="s lb" x="10" y="118">Final agent, after the gate's diff</text><rect class="bar" x="10" y="126" width="260" height="14" rx="3"/><text class="t vl" x="278" y="138">518</text><text class="s" x="10" y="166">Plans out of 518 that matched the gate.</text><text class="s" x="10" y="182">Dashed: agreement that measured nothing.</text></svg>
<figcaption>The 97.1% first-try agreement is the number I reported, because it is the one that measures the agent.</figcaption>
</figure>

## Debugging with the source open

Before submitting, I ran a consistency audit: similar cases should be treated the same way, or there should be a documented reason they aren't. It flagged six rows where the engine had decided a support record was gone, and I read the original files myself.

In one trace, a support lookup logged a cache miss. One second later, in the same trace, an attachment scan matched the requester's email on that record. The parser had let the cache miss stand in for the record, and a cache miss only tells you about the cache.

<figure class="fig">
<svg viewBox="0 0 360 250" role="img" aria-labelledby="cm-t"><title id="cm-t">A cache miss followed one second later by an attachment match on the same record: the old parser called the record gone, the fixed parser deletes and verifies it</title><rect class="bx" x="10" y="10" width="340" height="56" rx="8"/><text class="lb" x="24" y="33">Support lookup</text><text class="s" x="24" y="53">cache: miss</text><path class="ar" d="M180 68v10m-4 -4l4 4l4 -4"/><text class="s" x="192" y="80">one second later, same trace</text><rect class="bx" x="10" y="90" width="340" height="56" rx="8"/><text class="lb" x="24" y="113">Attachment scan, same record</text><text class="s" x="24" y="133">requester's email: match</text><path class="ar" d="M180 148v10H93v8m-4 -4l4 4l4 -4M180 158h87v8m-4 -4l4 4l4 -4"/><rect class="bx" x="10" y="170" width="166" height="74" rx="8"/><rect class="bar bad" x="22" y="186" width="10" height="10" rx="2"/><text class="lb" x="40" y="195">Old parser</text><text class="s" x="22" y="216">trusted the miss:</text><text class="s" x="22" y="233">record gone, no step</text><g class="hl"><rect class="bx" x="184" y="170" width="166" height="74" rx="8"/><text class="t" x="198" y="195">Fixed parser</text><text class="s" x="198" y="216">the scan decides:</text><text class="s" x="198" y="233">delete, then verify</text></g></svg>
<figcaption>A genuine "not found" after a miss still counts as absence, and a regression test pins both behaviours.</figcaption>
</figure>

I fixed the parser rule itself, and it changed six rows and no statuses, and the samples stayed at 29 of 32. Because those cases' tool results changed, 20 cached agent responses no longer matched, so I reran them live with 59 fresh calls instead of shipping fallbacks.

## Decisions, including the options I dropped

| Option | What I measured | Decision |
|---|---|---|
| A stronger model at higher effort on the iteration 1 design | Exact answers didn't move | Redesigned instead |
| Batch API for model calls | 991 seconds for one decision, against 17 to 22 seconds synchronously | Bounded synchronous calls |
| Abstain when uncertain | Uncertain cases scored nothing | Named, recorded defaults |
| Show the agent the engine's draft | Agreement that measured nothing | Policy lookup only |
| Let the model choose owners in tied cases | No evidence could prove any choice | Deterministic tie-break, all 29 ties listed |

## If this ran in production

A hackathon entry and a production system have different failure costs, so here is what I would add before trusting this with real deletion requests.

The gate enforces the fact layer's reading of the sources, so a parser that misreads a new format will be wrong consistently, and agreement won't reveal it. Parser coverage therefore comes first: skipped and truncated fields, files that produce no observations, and identifiers that never resolve, all tracked per run. Next come the agent signals: first-submission differences by reason, fallback reasons, retries and cache invalidations. A rising diff rate is the earliest sign that the agent and the engine have started to disagree about the world.

The most valuable upgrade would come from the data itself. An explicit link from each deletion job to the records it touched would replace every timing-based ownership inference, along with all 29 ties. The most valuable evaluation upgrade is a fresh set of independently labelled cases that never shaped a single rule.

## Where the 24 hours went

The clock times below come from my session log.

<figure class="fig">
<svg viewBox="0 0 360 300" role="img" aria-labelledby="ck-t"><title id="ck-t">How the 24 hours went: 30 minutes of planning, 9 hours 23 minutes on iteration 1, 3 hours 56 minutes on iterations 2 and 3, a 6 hour 30 minute break, and 2 hours 30 minutes on the live run and audits</title><text class="s lb" x="10" y="22">18:00 Problem arrives; read and plan</text><rect class="bar" x="10" y="30" width="15" height="14" rx="3"/><text class="t vl" x="33" y="42">30m</text><text class="s lb" x="10" y="70">18:30 Iteration 1: model as investigator</text><rect class="bar bad" x="10" y="78" width="282" height="14" rx="3"/><text class="t vl bad" x="10" y="112">9h 23m, measured and retired</text><text class="s lb" x="10" y="136">03:53 Iterations 2 and 3</text><rect class="bar hl" x="10" y="144" width="118" height="14" rx="3"/><text class="t vl hl" x="136" y="156">3h 56m</text><text class="s lb" x="10" y="184">07:49 Break</text><rect class="bx" x="10" y="192" width="195" height="14" rx="3"/><text class="t vl" x="213" y="204">6h 30m</text><text class="s lb" x="10" y="232">14:19 Live run, audits, final agent</text><rect class="bar" x="10" y="240" width="75" height="14" rx="3"/><text class="t vl" x="93" y="252">2h 30m</text><text class="s" x="10" y="286">16:49 Final submission. Times are IST.</text></svg>
<figcaption>Bar length is time. The winning design was built in under four hours, on top of everything iteration 1 measured.</figcaption>
</figure>

The lesson I took from the clock: when component metrics keep rising while the end-to-end number stays flat, the design can't finish the job, however well each piece works.

## Working with Codex

I set the direction, and Codex, my coding assistant, wrote nearly all of the code. My job was deciding what each stage had to achieve and how we would know it had, reading results against the source files, and making the calls: the redesign, which ownership hypotheses to trust, the tie-break, removing `draft_plan`, the cache-miss diagnosis and the conditions for adopting the final agent.

Prompts I relied on:

- "Show me counts, not prose."
- "I want to read the agent's actual behaviour, not counts. Paste three real traces."
- "What's the single weakest assumption still baked into output.csv? Give me one concrete case where it could be wrong."

I used the last one to pressure-test the submission before sending it. The tie-break came back as the weakest point, and it went straight into my interview preparation.

## The interview

For 30 minutes, the judge kept returning to the same questions in different forms. How did you design this? Why a deterministic engine? Why is this the right architecture? Why invest so much in reliability? Those were the choices that set the entry apart, so they were the ones I had to defend most.

I prepared in two ways. Every significant decision had a written reason and a trade-off, so I could explain it in my own words instead of reciting it. And I kept a list of what I would not claim as proven: the 29 tied cases, any accuracy on the hidden answers, and any claim that one model is simply better than another. It scored 25.8 out of 30.

The code is on GitHub as [ghost-data-still-exists](https://github.com/G26karthik/ghost-data-still-exists).

If you're building agents where the answer has to be provably right, I'd enjoy comparing notes.
