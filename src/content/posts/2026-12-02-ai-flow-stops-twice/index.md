---
title: "My AI ticket-to-PR run stopped 13 times. Now it stops twice."
description: "What made my ticket-to-PR skill keep stopping for me, and what I cut so it now stops only for the design and the ready question."
date: 2026-12-02
draft: false
tags: ["claude", "ai", "agents", "workflow"]
---

I use a Claude Code skill that takes a Jira ticket to a draft pull request. It designs with me, implements, runs a two-model code review, tests the running app, and builds clean commits. I measured it from my session transcripts, expecting to show my team how hands-off it was.

Across 40 runs, the median took 69 minutes of agent time and 13 replies from me. That isn't an agent working on its own. That's me babysitting.

## Where the stops went

![Replies per run by phase, before and after. Before: about 13 spread across the run. Now: one design stop and the ready question.](stops.svg)

Only about three were stops the skill made on purpose. The rest came from the design step asking one question at a time, expired AWS sign-ins, and handoffs asking "continue?". At the draft PR step, 73% of my replies were a plain "yes".

## What I cut

A run that goes well now stops twice: once to approve the design, with every question answered in one message, and once at the end to mark the PR ready. Everything in between is a rule.

| Used to stop | Now |
| --- | --- |
| Review findings | Fixes that keep to the ticket go in. A fix that changes what the ticket asks for still stops |
| A failed test in the running app | The agent fixes it and reruns. It stops if the same test fails twice |
| Commit plan and push | Draft PRs go up without asking. A force-push still stops |
| "Continue?" | Never asked |

The AWS sign-in stop turned out to be our own bug. The access token lasts an hour, but the sign-in behind it lasts much longer, and the cache holds a refresh token. Our check read the hour as the sign-in ending. Now it refreshes the token itself, and I only log in when the sign-in really ends.

## Testing a change to a Markdown file

I wrote four scenarios and had fresh agents say what they'd do next under the old and new skill text. The old text stopped in all 4. The new one made the intended call in all 8 runs. It fixed what it should and stopped only for a fix that changed the ticket's scope and for a force-push.

That shows the agent reads the rules the way I meant them. It doesn't show a real run stops twice. I'll measure the next few runs with the same script. I'd have bet the stops were in code review. They were spread across the whole run, and most were questions nobody needed to ask.
