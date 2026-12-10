---
title: "How I review my teammates' PRs"
description: "The scheduled task I use to find, review and verify the pull requests waiting on me, and why nothing posts until I say “send”."
date: 2026-12-10
draft: false
tags: ["claude", "ai", "agents", "code-review"]
---

When a teammate opens a pull request, I have a scheduled task do the first pass before I look. Its comments wait on a page until I've read them and decided what goes out. I've written up [one review round](https://rlamsal1256.github.io/rupak-learns/posts/2026-11-13-cutting-ai-code-review-noise/) and [where the queue fits in my day](https://rlamsal1256.github.io/rupak-learns/posts/2026-12-04-how-i-work-with-agents/). This is the whole queue.

![Four stages. Intake: every 30 minutes on weekdays from 8:00 to 18:30, read GitHub and Slack for PRs waiting on me, stop and close the tab if nothing is new, otherwise check out each PR with its ticket. Find, blind: a Claude reviewer, Codex, a security review with a checklist per repo and a QA tester (trial). Verify: verifiers try to disprove each finding, fix-checks ask whether earlier findings were fixed, criteria checks look for proof before asking, and merge risk (trial) is shown but never posted. Page and send: draft comments, one card per PR. I triage each one, then mark it Ready and say send, the only way to GitHub. The post refuses if the head moved. Below, rounds: round 1 reviews the whole PR, rounds 2 and 3 check only what changed and raise only new Critical or Should fix findings, and after round 3 only a new Critical.](queue.svg)

## Most runs do nothing

The queue checks five repos for PRs waiting on me: ones I haven't reviewed, ones I'm requested on, ones the author pushed to after my comments, and ones linked in a review request in the team's Slack channel. If nothing changed since the last run, it writes nothing and closes its own tab.

## Beside the code review

A security reviewer checks each diff against a checklist for its repo. Two trials run too. A QA tester's findings go out only if I pick them. Merge risk shows on the page and never gets posted.

## Nothing posts until I say send

Each finding is a draft comment. I keep it, edit it, drop it or send it back with `/redraft` and a note, and I can have one confirmed on the local stack first. My choices carry over when the author pushes.

Nothing reaches GitHub until I mark a PR Ready and say "send". The send refuses if the PR's head moved since the drafts, or if a comment lands on a line that already has a thread.

## Rounds have a limit

Round 1 reviews the whole PR. Rounds 2 and 3 check only what changed, and a new finding must be Critical or Should fix and caused by the PR. After round 3, only a new Critical gets raised. Without the limit, every push would get a fresh review of code it already passed.
