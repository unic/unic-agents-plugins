# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Breaking
- (none)

### Added
- (none)

### Fixed
- (none)

## [0.2.0] — 2026-12-11

### Breaking
- The plugin no longer sends the unslop skill's text at `SessionStart` and `SubagentStart`, and `/terse-orwell:setup` no longer offers to install it. The output style now states the unslop rules it was missing, so the rules still reach every session and subagent, about 2,300 characters cheaper each time. An installed unslop skill stays where it is; type `/unslop` to run it on a draft.

### Added
- (none)

### Changed
- The output style adds rules from the `ai-slop-check` skill in Unic Community Skills: no trailing clause that claims an effect without evidence, no invented contrast, no adjective without information, check absolute claims and numbers, one referent per pronoun, say which wording is yours, name the change rather than an assurance. The Shared setup rules add one: report an unverified gap to the user, not as a hedge in the text. The AI vocabulary lists keep only the words that turn up most, because swapping a word leaves the same empty sentence.
- The output style and the Shared setup rules are shorter. The rules no longer repeat the style, and repeated examples and explanations are cut. Both reach every session and every subagent, so each spawn pays less context.
- The Shared setup rules tell a subagent that the style covers its report and every artefact it writes, and that the report uses the artefact language. In chat, uncertainty is marked in the text. In an artefact, the gap goes to the user.

### Fixed
- `/terse-orwell:setup` now checks that no template placeholder is left in the block before it writes it.

## [0.1.1] — 2026-10-19

### Breaking
- (none)

### Added
- The README says that installing the plugin keeps an `outputStyle` you already set, and how to switch it to `terse-orwell:Terse Orwell`.

### Fixed
- The Git flow rules that `/terse-orwell:setup` writes no longer join two sentences with a colon, which broke unslop rule 14. Rerun `/terse-orwell:setup` to update an existing Personal layer.

## [0.1.0] — 2026-10-19

### Breaking

- (none)

### Added

- The output style `terse-orwell:Terse Orwell`: code first, short prose, Orwell's six rules for word choice, the unslop rules, and ASD-STE100 discipline for anything actionable.
- A `SessionStart` hook that sends the Shared setup rules to every session. The rules cover the blast radius of a choice, showing branches, PRs and worktrees, opinions without hedging, unslop, subagents, source accuracy, the verification loop, plan steps, parallel work, `git stash`, and self-improvement. The hook appends the unslop skill's text when `~/.claude/skills/unslop/SKILL.md` exists. It warns on every session until `/terse-orwell:setup` has run, and when unslop is missing.
- A `SubagentStart` hook that sends the output style and the same rules to every subagent.
- A `UserPromptSubmit` hook that names the chat language and the artefact language on every turn when the Personal layer sets two different languages.
- The command `/terse-orwell:setup`. It asks six questions and writes the first five answers between the terse-orwell markers in `~/.claude/CLAUDE.md`. A rerun replaces that block and keeps the rest of the file. When the user says yes, it installs the unslop skill with `npx skills add`. It shows the ponytail install commands and does not run them.

### Fixed

- (none)
