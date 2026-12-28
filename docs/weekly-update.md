# Weekly update

1. Save the transcript (.docx or .txt) in the `material` folder.
2. In Claude Code, opened in this folder, type `/weekly-update`.
3. Open the app, go to **Review & Approvals**, and select **Add for review**.
4. Approve, edit, reject or ask for clarification on each change. Records change only after approval.

`material/` and `private/` are ignored by git, so transcripts and data are not published.

## Notes format

One line per item in `private/extraction/YYYY-MM-DD.txt`, fields separated by `|`. `GEN` means project level. `-` means not stated. Timestamps are as in the transcript, for example `12:31` or `1:02:10`.

| Line | Meaning |
|---|---|
| `M\|date\|file name` | The meeting (required) |
| `S\|summary` | Executive summary (required) |
| `U\|experiment\|time\|text\|status` | Experiment update. Status is optional and only when clearly stated |
| `A\|key\|experiment\|owner\|due\|time\|text` | Action. Use the existing key if the task is already open |
| `T\|key\|time\|status\|text` | Status change of an action, only when confirmed |
| `D\|experiment\|time\|text` | Decision |
| `R\|experiment\|key\|time\|text` | Risk or dependency, new or raised again |
| `X\|experiment\|key\|time\|text` | Risk or dependency resolved |
| `L\|experiment\|date\|text` | Date or commitment |
| `K\|experiment\|measure\|value` | Reported result |
| `G\|experiment\|time\|text` | Scale-up discussion |
| `C\|text` | Something unclear or conflicting |
| `E\|id\|name\|owner\|objective` | New experiment |
