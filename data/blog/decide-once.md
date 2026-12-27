---
title: Decide once
date: 2026-12-28 00:27:00
category: Technical>Engineering
tags: ['engineering', 'ai', 'decision-making']
summary: AI agents kept asking me the same questions, so I wrote the answers down.
---

I build most of my side projects with AI coding agents. They're good at asking questions, and after a
dozen projects I noticed that I kept getting the same ones. Which database? How should people sign in?
Where does the menu go on a phone?

I had already answered all of these, usually several times. The answers were spread over a dozen
repositories, where the next agent would never look.

So I collected them. An agent read the decision records, docs and code of my projects, and drafted a
policy for each choice that kept coming up. I approved them one group at a time. There are now 229.

## What a policy looks like

Each one is a few lines long. This is the one about databases, slightly shortened:

> **Store data in SQLite for a single-user app, and in Postgres when more users are expected.**
>
> - **Unless:** several processes write, or the data is very large. Then use Postgres.
> - **Why:** SQLite is one file with nothing to run.
> - **Not:** Postgres on the principle that a real app needs a real database.

The "unless" matters most. A rule without an exit gets followed in places where it makes no sense.

## Three makes a default

One project proves very little, so each policy says how sure it is:

- **The same choice in three projects:** the agent uses it, and doesn't ask.
- **In one or two:** the agent uses it, and says so.
- **No clear pattern:** the agent asks me, and my answer becomes a new policy.

It also matters who made the choice. If an agent picked something in five projects and I never looked,
that isn't my opinion.

## Does it work?

I gave a new agent an invented app to plan and didn't mention the policies. My standing instructions
point to them, so it found them, planned the whole thing in three minutes and asked me one question: how should reminders arrive? I had never decided
that. Now I have, and it's a policy too.

It was one trial, and I didn't run it without the policies, so I can't say how many questions they saved.
It also turned up a policy that was wrong. That was useful: a mistake that's written down in one place can
be fixed in one place.

The policies themselves are private, because they quote private projects. The idea is easy to copy, though.
The next time an agent asks you something you've already answered, write the answer down where the next one
will look.
