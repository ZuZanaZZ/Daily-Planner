---
name: suggest-commit-message
description: Use when the user asks for a commit or merge message, e.g. "what would be a good commit message", "suggest a git message", or asks whether their message is good. Not for passing mentions of commits. Never commits.
---

# Suggest a commit message

Suggest only; the owner runs git.

1. Check `git status` and `git diff` (and `--staged`).
2. Reply with the message in a code block and one line on why. If the changes are unrelated, suggest splitting them (and say which files go in which commit). If the owner proposes a message, fix only what's wrong.

## Format

`type: description`, with an optional scope, e.g. `feat(settings): add repeating tasks`.

- One line, under ~70 characters.
- Description: imperative, present tense, lower case, no full stop.
- Say what changed in the app, not file names.
- Check spelling.
- Flag stray unrelated changes and files with secrets (`.env`, `settings.local.json`).

## Types

Changes to the app (API or UI):

- `feat`: adds, adjusts or removes a feature. Visual changes to the UI count as `feat` too.
- `fix`: fixes a bug of an earlier `feat`.
- `refactor`: rewrites or restructures code without changing behaviour.
- `perf`: a refactor that improves performance.
- `style`: code style only (whitespace, formatting). Never for how the app looks.
- `test`: adds or corrects tests.
- `docs`: documentation only (README, CLAUDE.md, skills).
- `build`: build tools, dependencies, project version.
- `ops`: deployment, CI/CD, workflows.
- `chore`: housekeeping such as `.gitignore` or the initial commit.

If a change fits two types, use the one that matters most to a user of the app.

Examples: `feat: add weekly page design in the editor`, `fix: align blocks in template pages`, `docs: update CLAUDE.md for repeating tasks`, `ops: add GitHub Pages deployment`.

Merge messages: `Merge dev: ...` with a short summary, no type.
