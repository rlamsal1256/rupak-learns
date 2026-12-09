---
title: "Cutting AI code review noise in half"
description: "How an agent whose only job is to argue each finding is wrong cut my AI code review comments in half without missing a bug."
date: 2026-11-13
draft: false
tags: ["claude", "ai", "code-review", "evals"]
---

I use an AI reviewer to draft comments on pull requests, and most of what it wrote wasn't worth reading. On a replay of 10 merged pull requests it drafted 53 comments, and 31 were nits. When most comments are nits, authors start skimming, and the one pointing at a real bug gets skimmed too.

So I rebuilt it to show fewer comments without missing bugs. On the same 10 pull requests it caught the same bugs with about half the comments and no nits. The difference came from an agent whose only job is to argue that each finding is wrong.

## How it works

Each review round has two reviewers and a verifier.

![One review round: two blind finders, pooled findings, and a verifier that tries to disprove each one](review-round.svg)

Claude and Codex review the pull request separately, blind to each other. I keep everything both find and don't vote, since a bug only one model spots is still a bug.

Each finding that would block a merge goes to a fresh verifier told to assume it's wrong. It reads the code, checks existing threads and runs a failing test when it can. Whatever survives becomes a draft, and I press send.

Skipping the vote follows the research. Models favour their own output ([Panickssery et al.](https://arxiv.org/abs/2404.13076)), miss errors in their own work that they catch in others' ([Tsui](https://arxiv.org/abs/2507.02778)), and majority voting in code repair amplifies shared wrong answers ([Vallecillos-Ruiz et al.](https://arxiv.org/abs/2510.21513)).

Strict reviewers were a mistake. With a required failure scenario and a cap on nits, they missed 4 of 10 known issues that a looser prompt caught. Now the reviewers stay broad and the verifier filters.

Review stops after three rounds, following [the Claude Code team's fix](https://claude.dev/blog/solving-code-review-at-anthropic/) for reviewers that keep re-flagging old code. Later rounds only check round 1's findings and the files that changed. Of 50 pull requests, 7 needed a second round and none a third.

## Results

I replayed 10 merged pull requests through both setups and scored blind against 18 issues people fixed or raised after the original review.

|  | Single reviewer | Verified review, run 1 | Verified review, run 2 |
| --- | --- | --- | --- |
| Real issues caught, of 18 | 13 | 14 | 13 |
| Comments shown | 53 | 29 | 28 |
| Shown as blocking | 11 | 18 | 16 |

Recall is a tie, since run-to-run noise is about one issue. Comments fell from 53 to under 30, and nits from 31 to zero.

Blocking findings rose from 11 to 16, past the 1.2x limit I'd set. Scorers found none of the 16 false. Ten matched known issues, at least four were real problems nobody had raised, and two were undecided.

The two models catch different bugs. On 5 pull requests with 10 known issues, Codex caught 3 and Claude 2, with 1 shared. Codex costs about $2.20 per pull request, and Claude now uses a quarter fewer tokens.

## What I can't claim yet

- Ten pull requests from one team. A difference of one or two issues is noise.
- Part of the answer key came from the old reviewer's own posted comments, which favours the old setup.
- I haven't tested two providers against one model run twice.

## Next steps

- Run the missing control: Claude twice against Claude plus Codex. If the second provider adds nothing, drop it and save the $2.20.
- Fix severity. The verifier sometimes files a confirmed bug as a question where a human reviewer called it a must-fix.
- Grow the replay set past 10 pull requests, so a difference of one or two issues means something.
- Keep measuring the security reviewer. In 8 pull requests it found two problems the code review missed, for about 16% more tokens.

## Try it

1. Run two reviewers on the same diff with broad prompts. Don't let either see the other's output.
2. Keep everything they find. Don't vote.
3. Send each blocking finding to a fresh agent told to prove it wrong, and let it run code.
4. Stop after three rounds, and keep a person on the send button.

To test it on your code, replay 10 merged pull requests against a hidden list of what got fixed after review, and score blind.

## Sources

- Panickssery, Bowman and Feng, [LLM Evaluators Recognize and Favor Their Own Generations](https://arxiv.org/abs/2404.13076)
- Tsui, [Self-Correction Bench](https://arxiv.org/abs/2507.02778)
- Vallecillos-Ruiz, Hort and Moonen, [Wisdom and Delusion of LLM Ensembles for Code Generation and Repair](https://arxiv.org/abs/2510.21513)
- Osmani, Lunt and Wang, [How the Claude Code team does code review](https://claude.dev/blog/solving-code-review-at-anthropic/)
