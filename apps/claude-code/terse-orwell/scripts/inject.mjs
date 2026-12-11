// @ts-check

// The plugin's only hook. Claude Code caps each hook's added context at 10,000
// characters, so `hooks/hooks.json` runs this script once per part, and the
// first argument names the part:
//
// - `rules`: the Shared setup rules. On SessionStart it also warns until
//   `/terse-orwell:setup` has run.
// - `style`: the output style, for SubagentStart, because a subagent never sees
//   the output style or a plugin's SessionStart context.
// - `language`: one line naming the chat and artefact languages from the
//   Personal layer, for UserPromptSubmit, because long runs of artefacts make
//   the chat drift.
//
// The event name comes from the payload on stdin. It exits 0 on every path. A
// hook that fails must not block a session, a prompt or a subagent spawn.

import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { CLAUDE_MD, findMarkers, START_MARKER } from './personal-layer.mjs'

const PLUGIN_ROOT = dirname(dirname(fileURLToPath(import.meta.url)))

/** @param {string} path */
function readOrEmpty(path) {
	try {
		return readFileSync(path, 'utf8')
	} catch {
		return ''
	}
}

/** @param {string} text */
function stripFrontmatter(text) {
	return text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '').trim()
}

/** @returns {string | null} the Personal layer, or null when `/setup` has not run */
function readPersonalLayer() {
	const text = readOrEmpty(CLAUDE_MD)
	const { start, end } = findMarkers(text)
	if (start === -1 || end < start) return null
	return text.slice(start + START_MARKER.length, end)
}

function buildSetupWarnings() {
	return readPersonalLayer() === null ? 'terse-orwell: no Personal layer yet. Run /terse-orwell:setup.' : ''
}

function buildLanguageReminder() {
	const layer = readPersonalLayer() ?? ''
	const chat = layer.match(/^- Chat language: *(.+?) *$/m)?.[1]
	const artefact = layer.match(/^- Artefact language: *(.+?) *$/m)?.[1]
	if (!chat || !artefact || chat.toLowerCase() === artefact.toLowerCase()) return ''
	return `Reply to the user in ${chat}; artefacts stay ${artefact}.`
}

/** @type {Record<string, () => string>} */
const PARTS = {
	rules: () => readOrEmpty(join(PLUGIN_ROOT, 'context', 'shared-setup.md')).trim(),
	style: () => {
		const style = stripFrontmatter(readOrEmpty(join(PLUGIN_ROOT, 'output-styles', 'terse-orwell.md')))
		return `Write every piece of prose you return in this style.\n\n${style}`
	},
	language: buildLanguageReminder,
}

try {
	const { hook_event_name: hookEventName } = JSON.parse(readFileSync(0, 'utf8') || '{}')
	const context = PARTS[process.argv[2]]?.() ?? ''
	const message = process.argv[2] === 'rules' && hookEventName === 'SessionStart' ? buildSetupWarnings() : ''
	/** @type {Record<string, unknown>} */
	const output = { hookSpecificOutput: { hookEventName, additionalContext: context } }
	if (message) output.systemMessage = message
	if (context || message) process.stdout.write(JSON.stringify(output))
} catch {
	// A bad payload gets no context, never a blocked session.
}
process.exit(0)
