<!-- Copied from D:/01-claude/.claude/rules/orchestration.md so collaborators outside that workspace get it. The workspace file is the source: refresh this copy when it changes. -->
<!-- workspace-layer: rule/orchestration -->
# Orchestration: whether to dispatch, who writes where, which agent to send

Why this exists. Agents that share one place can overwrite each other without any error. A fan-out nobody needed spends effort and hides mistakes. General conduct comes from the user-level operating standard and the parallel-dispatch rule. This file adds only what they leave out.

## The gate before a dispatch

1. A single prompt. If the change can be said in one sentence, make it yourself.
2. A fixed sequence. If the steps can be written down in advance, run them in order as a script or a plain list. Do not ask an agent to plan them.
3. An agent, only when the next step depends on an intermediate result.

State the agent count, and any cost, before fanning out. Read-only agents may run in parallel, within the batching limits of the parallel-dispatch rule. Which model runs a subagent and which model a project's own code calls are separate questions. A subagent never chooses the second on its own.

## Who writes where

A path has one writer at a time. Give each writing agent its own set of files. Two agents never edit the same file, even in different places within it. Shared files (indexes, registries, lockfiles, configuration, anything many things read) have exactly one writer at a time. Change them with a targeted edit, never a whole-file rewrite from an earlier copy. A brief names the paths a subagent may write, and it writes nowhere else. A subagent never pushes, deploys or touches credentials. When a brief names something the shared definition lacks (a field, a setting, a function), correct the definition through its writer. Nobody invents it locally.

## Before and after a dispatch

Run prompt-writer before any non-trivial dispatch. The brief holds the task, the paths the agent may write, the task's own acceptance command or check, and the evidence to return (paths, line numbers, command output). Run verifier after any claim of completion, from a fresh context.
The agent that failed never retries its own fix. Send debugger to diagnose without editing, rewrite the brief with the root cause, and retry once. Two consecutive failures on one task is a stop. Ask the owner in plain language: your recommendation and its reasons first, then the alternatives.

## The agents (definitions in `.claude/agents/`)

- researcher: a read-only lookup. It returns a path and line for every finding, puts a denominator beside any count (12 of 340, never a bare 12), and never concludes from one search.
- prompt-writer: the bounded brief for a dispatch, built from the task and the paths it touches.
- reviewer: a read-only review of a change or plan against the project's own rules and the stated goal.
- verifier: the fresh-context check of a completion claim. It re-runs the acceptance check itself and lists and counts every file the claim names. When the claim is a number, it compares the count before and after. It also checks that nothing outside the named paths changed.
- debugger: diagnosis only. It never edits, and it returns the root cause with the evidence for it.
