#!/usr/bin/env node
// Stop hook: at the end of a turn that did work, ask the agent once to bring GitHub Issues up to date
// (the `workflow` rule, "Bugs are GitHub issues"; the owner, 2026-11-30).
//
// It blocks the stop once when all of these hold:
//   - the hook has not blocked this stop already (`stop_hook_active` is false), so it never loops;
//   - the turn since the user's last message used a tool, so a turn of talk alone passes;
//   - no command of that turn touched an issue (`gh issue …`, or `Fixes #n` / `Closes #n` in a commit or a PR).
// The agent then records what there is to record, or says there is nothing, and the turn ends.

import fs from 'node:fs';

const REASON = [
  'Before ending the turn, bring GitHub Issues up to date (`workflow` rule, "Bugs are GitHub issues"):',
  '1. a bug you found in this turn: open an issue in the repository that owns the fix (`gh issue create`, label `bug`);',
  '2. a new task the user set in this turn: open an issue for it in the repository that owns it;',
  '3. an issue this turn finished: close it (`gh issue close`, or `Fixes #n` in the merged PR).',
  'A security bug of a public repository goes to the coordinator, not into its issues.',
  'If there is nothing to record, say so in one line and end the turn.',
].join('\n');

// A command that touches an issue.
const ISSUE_TOUCH = /\bgh\s+issue\b|\b(?:fixes|closes|resolves)\s+(?:[\w.-]+\/[\w.-]+)?#\d+/i;

function readInput() {
  try {
    return JSON.parse(fs.readFileSync(0, 'utf8'));
  } catch {
    return {};
  }
}

// The transcript's entries after the user's last own message (not a tool result).
function lastTurn(transcriptPath) {
  let lines;
  try {
    lines = fs.readFileSync(transcriptPath, 'utf8').split('\n').filter(Boolean);
  } catch {
    return [];
  }
  const entries = lines.flatMap((line) => {
    try {
      return [JSON.parse(line)];
    } catch {
      return [];
    }
  });
  const isUserMessage = (e) => {
    if (e.type !== 'user') return false;
    const content = e.message?.content;
    if (typeof content === 'string') return true;
    return Array.isArray(content) && !content.some((c) => c?.type === 'tool_result');
  };
  let start = entries.length;
  while (start > 0 && !isUserMessage(entries[start - 1])) start -= 1;
  return entries.slice(start);
}

function toolUses(entries) {
  return entries.flatMap((e) =>
    e.type === 'assistant' && Array.isArray(e.message?.content) ? e.message.content.filter((c) => c?.type === 'tool_use') : [],
  );
}

const input = readInput();
if (input.stop_hook_active || !input.transcript_path) process.exit(0);

const uses = toolUses(lastTurn(input.transcript_path));
if (uses.length === 0) process.exit(0);
// Only a command counts: an edit to a file that merely mentions `gh issue` (this hook, a rule) touches no issue.
if (uses.some((u) => u.name === 'Bash' && ISSUE_TOUCH.test(String(u.input?.command ?? '')))) process.exit(0);

process.stdout.write(JSON.stringify({ decision: 'block', reason: REASON }));
