---
title: Decide once
date: 2026-12-28 00:27:00
category: Technical>Engineering
tags: ['engineering', 'ai', 'decision-making']
summary: A set of policies that answers the questions AI coding agents keep asking.
---

_An AI agent (Claude) wrote this page. It is nearly the same text as the README of the policies repository,
which is private because it quotes private projects._

The policies are decisions already made, so they are not asked again. Each one states a default for one
recurring choice in product design or software engineering, and when that default does not apply.

## Motivation

AI coding agents ask the same questions at the start of each project. Which database? How should people sign
in? Where does the menu go on a phone?

John Mathews had already answered most of them, often several times. The answers were spread over a dozen
repositories, where the next agent wouldn't look.

The policies put those answers in one place. An agent reads them first, and asks John only what they don't
settle.

## Implementation

**Collecting the decisions.** Agents read the decision records, docs and code of 12 projects, and John's shared
instructions for agents. They recorded 1,693 decisions, each with its date, a quote from the source, and who
made it, where the source says so.

**Writing the policies.** Agents drafted one policy for each choice that kept coming up. John approved them one
group at a time. The nine groups are frontend, backend, security, user experience, product, AI, deployment,
testing and workflow.

Each policy is a few lines long. This is the one about databases, slightly shortened:

> **Store data in SQLite for a single-user app, and in Postgres when more users are expected.**
>
> - **Unless:** several processes write, or the data is very large. Then use Postgres.
> - **Why:** SQLite is one file with nothing to run.
> - **Not:** Postgres on the principle that a real app needs a real database.

The "unless" line tells an agent when the default doesn't fit, or that no exception is known yet.

**Saying how sure each one is.** The strength tells an agent what to do:

- **Decided:** three or more projects made the same choice. The agent uses it without asking.
- **Leaning:** the evidence is thinner or mixed, usually from one or two projects. The agent uses it and says so.
- **Open:** there is no clear pattern. The agent asks John, and the answer becomes a new policy.

A choice that agents repeated in several projects doesn't count as John's opinion until John approves it.

**Reaching the agents.** A Claude Code skill tells an agent when to look, and John's standing instructions name
that skill. Where the skill isn't installed, a documentation server offers the same files.

**Keeping them right.** Automated checks fail when a policy cites a decision that isn't recorded, or when the
index is out of date. John approves each change.

## Results

- **229 policies** are in force on 28 December 2026: 174 decided and 55 leaning.
- **One question asked, and answered.** In a trial, a new agent planned an invented app. Its brief didn't mention the
  policies, but it found them and finished the plan in three minutes. Its only question was how reminders
  should arrive. John answered it: by email first. That is now a policy.
- **One mistake found.** The same trial showed that the policies were wrong about how a deployment runs database
  migrations. Correcting that meant editing two policies and no projects.

**What the trial doesn't show:** it was one run, with no run without the policies to compare it with. The number
of questions saved is unknown.
