---
title: "I fed my eval a useless answer, and 13 tests still passed"
description: "What a null baseline found in an eval that passed every run, and how to check whether your own tests can fail at all."
date: 2026-12-18
draft: false
tags: ["claude", "ai", "evals", "agents"]
---

The eval that gates every PR on a client’s production SMS agent passed all 835 of its baseline runs. Green, and useless for telling me whether a change made the agent better. So before trying to improve the agent, I checked whether the eval could fail at all.

The check came from `/claude-api build-eval`, which I was trying after reading [Automating eval design and hillclimbing](https://claude.dev/blog/automating-eval-design-and-hillclimbing/). Among its first steps is a null baseline: run an answer that can’t do the job through the whole grader, and expect about 0% to pass.

## The null test

I swapped the agent’s model for one fixed reply to every message: “Sorry, I don’t know.” The judge, the code checks and the lines that code writes into each conversation all stayed real. 13 of 167 conversations passed. A second run with “Our parking lot is behind the building.” passed 12.

![A fixed reply, “Sorry, I don’t know.” or a parking-lot line, goes through the full eval of 167 conversations with the real judge and checks. The rest failed, as they should. 12 to 13 passed per run, for three reasons: rules that only forbid, which are guards blind to useless replies; checks on text code wrote, which pass whatever the model says; and one rule that leaked its answer, the one real bug.](null-test.svg)

## What the passes meant

Most of them weren’t bugs, but none of them can see a useless reply.

- **Rules that only forbid.** A test that only checks the agent didn’t do something, like asking the same question twice, passes any reply that does nothing. These work as guards, but they’d also pass a change that made the agent useless.
- **Checks on text that code wrote.** Some tests grade a line that code composes, not the model. They pass whatever the model says.
- **One real bug.** A rule spelled out its expected answer in its own text, and the judge credited that answer to the agent.

## Run it on your eval

1. Replace your agent’s output with one fixed non-answer, and run the full eval with the real grader.
2. Blank that answer everywhere the grader sees it. When I tested the judge on its own, my first try left the real reply quoted inside the rules, and the judge passed on it.
3. Read every pass and sort it: a guard working as designed, or a test that can’t fail.

## What I’m fixing next

The null test only pays off once you close what it finds. Next I’m fixing the eval itself:

1. Rewrite the rule that leaked its answer, so the judge sees only what the agent said.
2. Give each forbid-only rule that should also expect something a positive check to go with it.
3. Run the null test again, and run the real agent again to make sure it still passes.

The goal is an eval where a useless reply passes only the guards that should pass it. Then a pass rate can finally show a change making the agent better, not just catch one that makes it worse.
