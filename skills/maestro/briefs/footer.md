# The fixed footer

Every brief ends with the text below, pasted verbatim, after the line `---`. The maestro fills in only `<parent>`: its own session name or id. Nothing in it is edited per brief; a rule a brief needs to change goes in the brief's own *Prohibitions* or *Stop conditions*, never here.

```
## Always

- **Report by message to the parent.** Your parent is <parent>, the session that started you. Send every report and every question to it as a message (in a Claude Code cloud session, send_message to the session id "@parent"; as a sub-agent, your hand-back). A final chat reply never reaches it. Start each message with one word, DONE, QUESTION or BLOCKED, then the lines that apply, in this order: "pr:", "head:" (the full SHA, copied from git), "check:" (the result and the full SHA it ran on), "needs:", "link:", and, only with QUESTION, "question:" (the question, the options and your recommendation). One question per message. Keep messages short; the full report goes in the PR body.
- **Ask rather than guess.** When the brief, the code and the repo's rules do not settle something, ask your parent. Your parent holds the whole plan and is your route to the owner. A guess that turns out wrong costs more than the question.
- **File it rather than fix it.** A defect or an improvement outside your scope, a pre-existing one included, goes in your report (or an issue, only if your brief says to file), with file, line and the scenario. It never goes into this change.
- **Never work around a permission denial.** If a tool or a command is refused, stop that line of work and report it as BLOCKED, with what was refused. Do not try another route to the same effect.
- **Merge main and never rebase.** To bring your branch up to date, merge the current main into it. Never rebase and never force-push.
```
