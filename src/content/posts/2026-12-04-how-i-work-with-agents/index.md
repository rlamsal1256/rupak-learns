---
title: "How I work with agents, from ticket to PR"
date: 2026-12-04
draft: false
tags: ["claude", "ai", "agents", "workflow"]
---

Most of my day on a client project runs through about two dozen Claude Code skills. Some I start with a slash command. Most of the rest run on a schedule and leave me a page or a report.

I've written about [making my agent sessions more autonomous](https://rlamsal1256.github.io/rupak-learns/posts/2026-12-02-ai-flow-stops-twice/) and [finding the bottleneck in my AI workflow](https://rlamsal1256.github.io/rupak-learns/posts/2026-12-03-ai-workflow-bottleneck-is-me/). This post is the tour: which skill does what, when it runs, and which decisions stay mine.

## The loop

Five stages take a rough ask to a ticket checked on dev. I start the slash commands. The scheduled tasks run on a clock and write a page, a brief or a report for me.

![Five stages with the commands I run and the scheduled tasks for each. Ticket: /groom, /alarm-fixes, /flaky-fixes, with aws-alarm-triage at 9:00 and 14:00 and a weekly flaky-test report. Build: /ticket-to-pr, no scheduled task. Review: /code-review, /review-queue, /redraft, with pr-review-queue every 30 minutes. Merge: /triage-review, with approved-pr-triage at 10:30 and 15:30. Done: /dev-close-out, with dev-close-out at 12:00 and 15:00. A feedback row, /retro and /guardrail-audit with a weekly audit, loops back to the start.](loop.svg)

Build is the only stage with no scheduled task. Every /ticket-to-pr run starts because I picked the ticket.

## 1. Ticket: work arrives three ways

- `/groom` turns a rough ask into the fewest tickets that deliver it. It reads Jira and the code, asks me up to five questions in one message with its proposed answers, and writes nothing until I say so.
- `aws-alarm-triage` (9:00 and 14:00) explains new alarm emails from the logs and the code, and writes fix briefs. `/alarm-fixes` turns the ones I pick into runs.
- `weekly-flaky-test-report` (Mondays) lists the Playwright specs that flaked in CI. `/flaky-fixes` starts a run for each.

Neither scheduled task edits a repo or creates a ticket. I decide which fixes start.

## 2. Build: one command, eight stations

`/ticket-to-pr ABC-123` takes a ticket key and ends with a draft PR, across one repo or several. Most stations are their own skill, so I can change one without touching the rest.

![The eight stations of /ticket-to-pr: preflight, design, implement, simplify and unslop, review and gate, /verify, draft PR, ready for review. I approve the design and say when it's ready. Review, /verify and draft PR stop only when a rule says so, like a fix that changes the ticket, a red gate, a third review round, a shared stack or a force-push.](route.svg)

A run that goes well stops for me twice. The other stops happen only when a rule says so, like a fix that changes the ticket or a force-push. Every stop sends a notification, since I usually have another session open. I wrote up [how the review station works](https://rlamsal1256.github.io/rupak-learns/posts/2026-11-13-cutting-ai-code-review-noise/) separately.

## 3. Review: my queue reviews theirs

`pr-review-queue` runs every 30 minutes on weekdays. It gives each PR waiting on me the same two-model review plus a security review, and drafts the findings that survive verification onto a page. I approve each comment before it posts, or send it back with `/redraft`. `/review-queue` reruns it on PRs I name, and `/code-review` reviews one PR right now.

A review comment goes out under my name, so nothing posts until I've read it.

## 4. Merge: answer review, then ship

`approved-pr-triage` (10:30 and 15:30) merges my approved PRs that have nothing left to answer. On the rest, it reads new review threads, commits verified fixes locally and drafts replies for me to send. `/triage-review` does the same for one PR on demand.

Both check each comment against the code first. A comment that holds up gets a fix. A wrong or out-of-scope one gets a reply saying why, not a change.

## 5. Done: check it on dev

Merged isn't done. `dev-close-out` (12:00 and 15:00) drafts a check for each merged ticket that has deployed. `/dev-close-out` runs the plan on dev once I approve it. When I accept what it couldn't check, it attaches the evidence and moves the ticket to Done.

## Feedback: the loop fixes itself, slowly

Every skill is a Markdown file in a repo I keep, so a fix is a PR, not a note to myself. `/retro` reads a bad session's transcript and proposes the smallest change that would have prevented it. It changes nothing until I pick one.

![Review findings and alarm fix briefs feed a weekly guardrail audit. It groups 30 days of findings by defect and keeps a group seen in two or more PRs, or a critical or security bug. It proposes an ESLint rule first, then a CI check or test, then an AGENTS.md convention. I pick which briefs /guardrail-audit turns into PRs, and every later PR runs into them.](guardrail.svg)

A review comment fixes one PR. A lint rule fixes every PR after it, including the ones agents write.

## A weekday, by the clock

![A weekday timeline in Eastern time. pr-review-queue runs every 30 minutes from 8:00 to 18:30. standup-draft runs at 10:30. aws-alarm-triage at 9:00 and 14:00. approved-pr-triage at 10:30 and 15:30. dev-close-out at 12:00 and 15:00.](weekday.svg)

Mondays add three more before 10:00: the flaky-test report, the guardrail audit and a worktree cleanup.

In between, I run `/ticket-to-pr` on whatever's next, often two at once. To pick what's next, `/whats-next` reads what the scheduled tasks wrote and prints one list ordered by who's blocked: alarms first, then teammates' PRs, then mine, then tickets to close out.

## If you want to try this

I didn't build this in one go, and you shouldn't either. In the order I'd do it again:

1. Write one skill for the task you repeat most, end to end, and keep it in a git repo from day one.
2. Run it for a few weeks before tuning it. My ticket run stopped for me 13 times before I measured it, and most of those stops were questions nobody needed to ask.
3. Add a scheduled task that only reads and writes a page, like alarm triage. A task that can't change anything is safe to leave running.
4. Keep a person on anything that speaks for you. Review comments, replies to reviewers and the standup all wait for me.
5. Add `/retro` and a weekly audit, so the same mistake turns into a skill change or a lint rule instead of a habit.

## Wrapping up

The skills do the work at every stage. The calls stay mine: which ticket to start, whether the design holds, what goes out under my name and when it's done. Those calls are where the time goes now, as I found when I [timed four months of my transcripts](https://rlamsal1256.github.io/rupak-learns/posts/2026-12-03-ai-workflow-bottleneck-is-me/).

A trimmed copy of the script I used reads your local Claude Code transcripts and times each session by skill. It's [on GitHub](https://gist.github.com/rlamsal1256/b385ae889122e334b1ae286897afffe6) if you want to measure your own.
