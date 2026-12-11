# Documentation

Everything written down about this template, and what each thing is for.

## Start here

| Document | What it is for |
|---|---|
| [`../README.md`](../README.md) | Setting the template up and running it. Read first. |
| [`../CLAUDE.md`](../CLAUDE.md) | **The guardrail.** The conventions in one page, and the new-feature checklist. Claude Code reads it automatically; read it yourself before your first change. |
| [`rules/README.md`](rules/README.md) | **The rules, one per file.** The detail behind every line in `CLAUDE.md` — what the rule is, how it works here, what was deliberately left undone, and how to check the file is still true. |
| [`FRONTEND_ARCHITECTURE_GUIDE_V3.md`](FRONTEND_ARCHITECTURE_GUIDE_V3.md) | **The narrative.** How the pieces fit together, and the life of a request end to end. Read this when meeting the codebase; read `rules/` when making a decision. |

## Reference

| Document | What it is for |
|---|---|
| [`../RELEASE_NOTES.md`](../RELEASE_NOTES.md) | What changed in each version of the template. |
| [`REBRAND.md`](REBRAND.md) | **Making the template's look your project's.** Every place the brand lives: the colour lines, the fonts, the logo, the icons, the wash. |
| [`OPTIONAL_PARTS.md`](OPTIONAL_PARTS.md) | **What you can delete.** Every optional subsystem, what it costs to keep, and the one command that removes it cleanly. Generated from `ncube.js` — read this early, while removal is still easy. |

## Which one do I read?

| I want to… | Read |
|---|---|
| get the app running | [`../README.md`](../README.md) |
| strip out what my project won't use | [`OPTIONAL_PARTS.md`](OPTIONAL_PARTS.md) |
| give the project its own colours, fonts and logo | [`REBRAND.md`](REBRAND.md) |
| understand the shape of the codebase | the architecture guide |
| know whether I am allowed to do X | the matching file in [`rules/`](rules/README.md) |
| check myself before opening a PR | the new-feature checklist at the end of [`../CLAUDE.md`](../CLAUDE.md) |
| point an AI tool at the conventions | [`../CLAUDE.md`](../CLAUDE.md) — Claude Code reads it automatically; tell any other tool to read it from the repo |

## The one-owner rule

Each rule has exactly one home, in [`rules/`](rules/README.md). Everything else states it
briefly and links there. When a rule changes, that folder is what you edit — otherwise the
same contract ends up restated in four places and the copies disagree.
