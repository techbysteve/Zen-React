# GitHub Issues

Publish issues and specs as GitHub issues in `techbysteve/Zen-React`.
Run `gh` from this clone so it uses the repository remote.

## Common operations

- Create with `gh issue create --title "..." --body "..."`. For multiline text, use `--body-file -` with a heredoc.
- Fetch a ticket with `gh issue view <number> --comments`. Use `--json number,title,body,labels,comments` for structured output.
- List with `gh issue list --state open --json number,title,body,labels,comments`. Filter by label or state as needed.
- Comment with `gh issue comment <number> --body "..."`.
- Change labels with `gh issue edit <number> --add-label "..."` or `--remove-label "..."`.
- Close with `gh issue close <number> --comment "..."`.

**PRs as a request surface: no.**

## Wayfinder

- Create a `wayfinder:map` issue with Notes, Decisions-so-far, and Fog.
- Link each ticket as a sub-issue. If unavailable, use a task list in the map and add `Part of #<map>` to the ticket.
- Label tickets `wayfinder:research`, `wayfinder:prototype`, `wayfinder:grilling`, or `wayfinder:task`.
- Record blockers with GitHub issue dependencies using the blocker's numeric database ID. If unavailable, list them as `Blocked by: #<n>, #<n>` at the top of the ticket.
- Choose the first open, unassigned ticket in map order with no open blockers. Claim it with `gh issue edit <number> --add-assignee @me` before starting work.
- Comment with the answer, close the ticket, and add a summary and link to Decisions-so-far.
