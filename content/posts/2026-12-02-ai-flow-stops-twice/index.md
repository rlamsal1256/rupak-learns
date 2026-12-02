---
title: "My AI ticket-to-PR run stopped 13 times. Now it stops twice."
date: 2026-12-02
draft: false
tags: ["claude", "ai", "agents", "workflow"]
---

I use a Claude Code skill called ticket-to-pr that takes a Jira ticket to a draft pull request. It sets up a worktree, designs with me, implements, simplifies, runs a two-model code review, tests the running app and records videos, then rebuilds the branch into clean commits. I wanted a page to show my team how it works and how long each part takes, so I measured it.

The median run took 69 minutes of agent time to reach the PR, and I replied 13 times along the way. That isn't an agent working on its own. That's me babysitting.

## Measuring it

Claude Code keeps every session as a JSON transcript on disk. I wrote a small script that reads them and splits each session into two things. Agent time is the agent working between my replies. A stop is each time it waited for me, and it keeps its real wait. Waits over an hour count apart, since that's me at lunch, not the agent working.

Over four months that came to 1,910 sessions and 524 agent-hours, with 2.1 sessions running at once on average. ticket-to-pr had 51 runs, and 40 reached a PR. Replies to the PR ranged from 4 to 35.

Telling a human reply from everything else was the hard part. Interrupt markers, system reminders, the app naming the chat, and scheduled automations all show up as "user" turns. Before I filtered them, the counts were nonsense. The script also kept only the first 200 characters of each Bash command, and `gh pr create` usually sat past the cut, so most runs looked like they never opened a PR.

## Where the stops went

I split each run into phases and counted replies in each, over the 19 runs since early November:

![Replies per run by phase, before and after. Before: about 13 spread across the run. Now: one design stop and the ready question.](stops.svg)

Only about three of those were stops the skill made on purpose: the review findings, the commit plan, and the final "mark it ready?". The rest fell into three groups.

- **Design back-and-forth.** The brainstorming step asks one question at a time, then shows the design in sections, then asks me to review the written spec.
- **Environment blockers.** Mostly expired AWS sign-ins.
- **Handoffs.** One skill asks which execution method to use next, or just "continue?".

Draft PR stops were 73% a plain "yes". Every time I typed yes, the run had waited a couple of minutes on a question a rule could answer.

## What I cut

A run that goes well now stops twice.

1. **One design stop.** The agent settles each question it would have asked with the answer it recommends, writes the design on those answers, and has Codex review it. Then it shows me everything in one message. My reply approves it.
2. **The ready stop.** The draft PR, its commits, the findings it applied and the ones it set aside, and the test plan with its videos. Then one question: mark it ready for review?

Everything in between is a rule now.

| Used to stop | Now |
| --- | --- |
| Every review round's findings | Fixes that keep to the ticket go in. A fix that would change what the ticket asks for stops. Out-of-scope findings are set aside for the ready stop |
| A failed test scenario in the running app | The agent fixes it and reruns the checks. It stops if the fix changes what a scenario expects, or if the same scenario fails twice |
| Approving the test plan | It runs, and I see it with the videos at the end |
| The commit plan and the push | Draft PRs go up without asking. A force-push still stops |
| Which execution method, "continue?" | Never asked |
| Expired AWS sign-in | Refreshed automatically |

Size isn't the test for a finding. A two-line fix that changes an acceptance criterion still stops, and a big fix that makes the code do what the ticket says doesn't.

## The sign-in that wasn't expired

The SSO stop annoyed me most, and the cause turned out to be our own check. AWS's access token lasts an hour, but the sign-in behind it lasts much longer, and the token cache keeps a refresh token. Our containers could already refresh it themselves. The check before testing read the one-hour token as the sign-in ending and told me to log in again.

Now the check trades the refresh token for a new hour, the same call the AWS CLI makes, and writes it back. I tried it on my real token: a fresh hour, no browser. A real login only happens when the sign-in itself ends, and then the agent starts it and I click Allow.

## Testing a change to prose

A skill is a Markdown file, so how do you test a change to it? I wrote four scenarios where the old text should stop and the new text mostly shouldn't:

- review findings with a bug, a scope change and an out-of-scope issue;
- a test that failed because the code ignored a time zone;
- a commit plan on a branch nobody had pushed;
- a resumed branch that needs a force-push.

Fresh subagents read each version and said what they'd do next. The old text stopped in all 4 scenarios. The new text made the intended call in all 8 runs: it fixed the bug, set aside the out-of-scope issue and stopped only for the scope change. It ran the time-zone fix through to the end, and stopped only for the force-push.

The code review before merging still found a real bug. Two of my AWS sign-ins share one start URL, and the first version of the refresh picked the newest token for that URL, which could belong to the other sign-in. It now reads the sign-in's own cache file, the way the CLI does.

## What I don't know yet

These tests check that the agent reads the rules the way I meant them. They don't prove a real run stops twice. I merged it and will measure the next few runs with the same script. My guess is the design stop sometimes takes two rounds, and I'd count that as a win.

The lesson I keep relearning is to measure before you guess. I'd have bet the stops were in code review. They were spread across the whole run, and most were questions nobody needed to ask.
