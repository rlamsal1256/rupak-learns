---
title: "I measured four months of my AI workflow. The bottleneck is me."
description: "I set out to speed up the agent in my ticket workflow. Four months of timing data pointed at me instead."
date: 2026-12-03
draft: false
tags: ["claude", "ai", "agents", "workflow"]
---

I hand Jira tickets to an AI agent. It writes the code, gets two models to review it, tests it in a browser and opens a draft PR. I figured the agent was the part to speed up, so I timed four months of my transcripts.

It isn't. The agent works about 71 minutes per ticket. The ticket takes six hours to reach a PR. The rest is almost all the agent waiting on me.

## The loop

Five stages. A skill or a scheduled task does the work at each one, and I make the calls.

![A ticket goes through five stages: ticket (/groom), build (/ticket-to-pr), review (pr-review-queue), merge (/triage-review) and done (/dev-close-out). /retro and a weekly guardrail audit feed lessons back into the skills.](loop.svg)

Every slash command is a skill file in a repo I keep. When a run goes badly, /retro turns it into a PR against that repo.

## Inside one run

Eight stations, each one a skill. Since December 2 a run that goes well stops for me twice, at the design and at the end. I wrote up [how I cut it from 13](https://rlamsal1256.github.io/rupak-learns/posts/2026-12-02-ai-flow-stops-twice/).

![The eight stations of /ticket-to-pr with median agent minutes: preflight 1, design 7, implement 14, simplify and unslop 9, two-model review 25, /verify 17, draft PR 4, ready for review 4. I decide at the design and at ready; review, /verify and draft PR stop only when a rule says so.](route.svg)

The dotted lines stop only when a rule says so, like a fix that changes the ticket or a force-push.

## Where the time goes

About 71 minutes of agent work sit inside six hours on the clock.

![Per phase, median agent minutes and my stops per run. Review (25) and /verify (17) take the most agent time. Design (4.0) and the time after the PR opens (5.6) stop me most.](phases.svg)

Each phase's median stands alone, so they don't add up to the run's.

## The bottleneck is me

Shaving ten minutes off review barely moves a six-hour ticket. I assumed the fix was fewer stops. That's only part of it.

![Share of 558 clock hours across 47 runs, session start to PR: the agent working 11%, waiting on me for an hour or less 10%, waiting on me for over an hour 78%, nobody working 1%.](clock-split.svg)

The short waits, a quick yes or a two-line answer, add up to about as much as the agent's own work. The long ones are the problem. 29 of 47 runs had at least one wait over an hour.

The transcripts don't say where I was. I do run about two sessions at once, so a question can easily land while I'm in the other one.

On December 2 I cut a good run to two stops. Two runs have finished since, too few to tell. What I'll watch is whether the long waits shrink with the stops, or just move.

## How I measured it

A script reads my local Claude Code transcripts, 1,965 sessions from July 30 to December 3.

- Agent time counts the gaps that end in agent work. A gap over an hour counts as nobody working.
- A stop is my reply after the agent's turn. Its wait counts toward clock time only.
- Clock time runs from session start to `gh pr create`, waits included.
- A long wait is a stop I answered more than an hour later.
- Two-model review joined the run on October 27, so 25 of the 47 runs have it.
- One transcript is one run, so a resumed ticket counts twice. Cloud routines aren't counted.
