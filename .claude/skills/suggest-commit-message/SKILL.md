---
name: suggest-commit-message
description: Use when the user asks for a commit or merge message, e.g. "what would be a good commit message", "suggest a git message", or asks whether their message is good. Not for passing mentions of commits. Never commits.
---

# Suggest a commit message

Suggest only; the owner runs git.

1. Check `git status` and `git diff` (and `--staged`).
2. Reply with the message in a code block and one line on why. If the changes are unrelated, suggest splitting them. If the owner proposes a message, fix only what's wrong.

## Style

- One line, under ~70 characters, capital letter, imperative verb: Add, Fix, Update, Move, Replace, Remove, Rename.
- No full stop, no `feat:` prefixes.
- Say what changed in the app, not file names.
- Check spelling.
- Flag stray unrelated changes and files with secrets (`.env`, `settings.local.json`).

Examples: `Add weekly page design in the editor mode`, `Fix block alignment in template pages`.
