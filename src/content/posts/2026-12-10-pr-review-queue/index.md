---
title: "The queue that reviews my teammates' PRs"
description: "How a scheduled task finds the pull requests waiting on me, reviews them, and holds every comment until I’ve read it and said “send”."
date: 2026-12-10
draft: false
tags: ["claude", "ai", "agents", "code-review"]
---

When a teammate opens a pull request, a scheduled task reviews it before I do. By the time I look, its findings have survived an attempt to disprove them and sit on a page as draft comments. My part is to read them and decide what goes out.

I've written up [one review round](https://rlamsal1256.github.io/rupak-learns/posts/2026-11-13-cutting-ai-code-review-noise/): Claude and Codex as blind finders, and a verifier that tries to disprove each finding. In [How I work with agents](https://rlamsal1256.github.io/rupak-learns/posts/2026-12-04-how-i-work-with-agents/), the queue got one paragraph. This post covers the rest of it: which PRs get in, what runs beside the code review, the page where I triage, the send, and why later rounds raise less.

![The queue from start to finish. Every 30 minutes on weekdays, a run reads GitHub and Slack for PRs waiting on me and compares them with the last run. If nothing is new, it stops and closes its own tab. Otherwise a code review, a security review and a QA tester run on each PR, then a merge-risk check that is shown but never posted. Draft comments land on a queue page, where I keep, edit, drop or redraft each one, then mark the PR Ready and say send. The send checks the head is unchanged and no comment clashes with a thread, and posts the review, which freezes its findings. When the author pushes, the next run starts the next round on the changes only.](queue.svg)

## Most runs stop after two reads

`pr-review-queue` runs every 30 minutes on weekdays, from 8:00 to 18:30, across five repos. A PR counts as waiting on me when one of these holds:

- Someone else opened it, it isn't a draft, and I haven't reviewed it. It stays in the queue until it merges, even after a teammate approves it, and its card says who approved.
- I'm a requested reviewer.
- The author pushed after my latest review left comments or asked for changes. Commits after my approval don't bring it back.
- A teammate linked it in a review request in the team's Slack channel.

The Slack rule is narrow. Only a top-level message with a PR link counts. A link in a thread reply, or "ready for re-review" with no link, gets missed, and the GitHub rules catch most of those anyway. A request stands until I review the PR after it, or the PR closes or goes back to draft.

Each run reads GitHub, reads Slack, and compares what it found with the PRs and heads it already reviewed. If nothing changed, it writes nothing to the page, replies that nothing is new, and closes its own tab. Most runs end there. Without the close, those quiet runs would pile up in my sidebar. A run that does find work reviews only the PRs that arrived or changed since the last one.

## Three more reviewers run beside the code review

Every PR gets the two-model code review from the earlier post. Two more reviewers start in the same wave, and a third runs once every finding is verified.

- **Security review.** A security reviewer checks the diff against a checklist for that repo. Each of the five repos has its own, because an API and a web front end go wrong in different ways. Its findings go through the same disprove step and carry a Security label on the page.
- **QA tester (trial).** On a PR's first review, a tester asks what the change could break that nobody wrote down. It runs on three of the five repos. Its findings sit in their own section on the card and stay out of the review unless I pick one. They never change the proposed review event, the counts or the round.
- **Merge risk (trial).** After verification, one agent per PR on the same three repos rates alignment, impact, verification, rollback cost and error detection, and gives a level. I see it on the page and in the run summary. It's never posted. Every verdict goes in a log, so I can check the levels later against reverts, hotfixes and follow-up PRs.

Merge risk stays off GitHub because it's a judgment about a teammate's work that I haven't checked against anything yet. Until the log says the levels mean something, it's a note to me.

## I triage on one page

Each PR gets a card on a page, with the verified findings as draft comments, their severity and which model found them. For each comment I choose one of four:

- Keep it as drafted.
- Edit the text.
- Drop it. Nits start out dropped.
- Mark it Redraft and type a note saying how it should change.

`/redraft` handles the notes. It re-reads the code at the PR head, rewrites the comment from my note and the finding's evidence, and writes that one comment back to the page. The severity changes only if my note asks.

Some findings can only be proved with the app running. The run summary lists each one as "Confirm on the local stack?". When I say yes, an agent starts the local API and web app, checks that one finding, and updates its card. If the finding doesn't hold, it moves to dropped with the reason.

Authors push while a card waits for me. The next run reviews the new head, and my decisions on the card carry over, so a typo fix doesn't make me triage the PR again.

## Nothing posts until I say send

Two things have to happen before a review reaches GitHub. I mark the PR Ready on the page, and I type "send" in the run's session. A card alone never posts.

Then `send.py` builds a review for each Ready PR. It holds a PR back and says why when:

- The PR's head moved since the comments were drafted. The comments would point at code nobody reviewed, so the send offers to re-run the queue on the new head instead.
- A comment is still waiting for `/redraft`.
- The review didn't finish, or GitHub didn't return the current head.

The posting script checks one more thing. It refuses an inline comment within three lines of a thread already on the PR, and shows me the threads. I drop or reword mine, and it posts over the thread only if I say so for that PR. A finding that answers an existing thread goes in as a reply in that thread, not as a new comment beside it.

## Rounds keep a review from going on forever

A round counts only when I send a review, and sending freezes that round's findings.

- **Round 1** reviews the whole PR.
- **Rounds 2 and 3** check each frozen finding for a fix and read only the files changed since the last reviewed head. A new finding must be Critical or Should fix, and the PR must have caused it.
- **After round 3**, only a new Critical gets raised, and the review suggests stepping back from the approach.

Without the bounds, every push gets a fresh full review. The reviewers find new things to say about code they already passed, and the author chases a target that keeps moving. With them, the author knows round 2 is about what they changed. If a PR leaves the queue and someone asks me to look again, it picks up at the round it reached.

## Wrapping up

The agents do the reading: GitHub every half hour, every finding argued against, the app started when I ask for a finding to be confirmed. Two calls stay with me: what each comment says, and when the review goes out. A review goes out under my name, so the queue can draft as much as it likes and post nothing.
