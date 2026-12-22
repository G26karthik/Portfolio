---
kind: case
title: "Ghost Data"
kicker: "HackerRank Orchestrate 2026 · Deletion audit agent"
hook: "An AI agent that finds the copies of your data a company forgot to delete, and plans how to remove them safely."
plain:
  problem: "When you ask a company to delete your data, copies often stay behind in a backup, a support ticket or an analytics tool, and nobody checks."
  built: "An AI agent that finds those copies. It follows one person through every system, finds what is left, and writes a clean-up plan with proof for each step. Ordinary code then checks the plan and sends it back if a fact is wrong."
  result: "Winner of HackerRank Orchestrate, an international agentic AI hackathon. 518 requests audited in 24 hours."
placement: "Winner, HackerRank Orchestrate"
year: 2026
order: 0
field: "A deleted record, still there in its copies"
role: "System design and direction"
metrics:
  - { value: "29 of 32", label: "Public sample cases answered exactly right, with no extra steps" }
  - { value: "503 of 518", label: "Plans right on the agent's first submission; it fixed the other 15 from the gate's feedback" }
  - { value: "88.6", label: "Final score out of 100, across output, code, an interview with an AI judge and the transcript" }
skills: ["Tool-using agents", "Deterministic gating", "Evidence citation", "Identity resolution", "Evaluation design", "Privacy auditing"]
stack: ["Python", "OpenAI tool calling", "SQLite", "pytest", "GitHub Actions"]
links:
  - { label: "Full write-up", href: "https://g26karthik.dev/writing/hackerrank-orchestrate-october-2026/" }
  - { label: "GitHub", href: "https://github.com/G26karthik/ghost-data-still-exists" }
pipeline:
  - { name: "Identify", detail: "Links one person across current and old emails, phone numbers, user IDs and hashes" }
  - { name: "Rebuild", detail: "Reconstructs what each system held at the moment of the audit" }
  - { name: "Investigate", detail: "The agent searches through read-only tools and writes its own plan, citing evidence for each step" }
  - { name: "Gate", detail: "Code checks every plan and sends back the difference; nothing is written until it passes" }
  - { name: "Replay", detail: "The whole run repeats offline, with no API key, to the same bytes" }
next:
  - "Give facts to code and judgement to the model, and decide which is which before writing a prompt."
  - "Treat a perfect score as a question. Find out what the test was really measuring before believing it."
  - "Write down the conditions for shipping a new version before running it."
---

## The problem

When you ask a company to delete your data, a workflow runs and reports success. Your record leaves the main database. It can still be sitting in a read replica, in a PDF attached to a support ticket, in an analytics profile, or in a backup that someone is allowed to restore. Sometimes a sync job is still switched on, and it writes you back in.

The challenge was to audit 518 of these deletion requests in a 24-hour hackathon. The evidence came as database snapshots, JSON exports, six kinds of log, PDFs and screenshots of admin consoles. For each request the system had to say whether the person was really gone and, if not, what to do about it, in what order, and which piece of evidence proved it.

## What I built

An agent and a gate. The agent investigates through read-only tools, decides which records matter, and writes a remediation plan. The gate is ordinary code that works out the facts on its own and compares. If the two disagree, the agent gets the difference back and has to look again.

One rule held the design together: **a workflow's SUCCESS is a claim. Only a readback of the record itself is evidence.**

## What changed the result

**The first design was wrong.** I began with the model as the investigator. Its reading of individual records climbed from 14 of 23 to 22 of 23, and the number of fully correct answers did not move. A larger model did not move it either. The mistakes were in the joins and the rules, which is work for code, so I rebuilt the system around a deterministic engine. The samples went to 18 of 32, and then to 29.

**Then the agent agreed with the engine every single time.** That looked like success, so I read the tool code. One tool was handing the model the finished answer. I removed it, gave the agent only the policy, and made it build each plan itself. Agreement on the first submission dropped to 503 of 518. That is the number I trust, because it is the first one that measured anything.

## Results

The entry won, with a score of 88.6 out of 100. All 518 requests were answered, every plan passed the gate, and none had to fall back to the engine's own answer.

I set the direction and made the decisions; Codex, my coding assistant, wrote nearly all of the code. The [full write-up](/writing/hackerrank-orchestrate-october-2026/) covers the scoring, the failed versions and what I would still fix.

## What I took from it

Most of the improvement came from deciding what the model should not do. Once code owned the facts, the model was free to do the part it is good at: following a trail through messy evidence and explaining where it led.
