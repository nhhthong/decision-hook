# Decision Hook demo video: script

Target length 3:45 (limit 5:00). Language: English, as the contest requires. Voice: ElevenLabs voice id `cBTYF7NiJbR8Bvmdeuse`, model `eleven_multilingual_v2`, one audio file per narration block (N0 to N6). Screen size 1920x1080, browser zoom 100 %.

Look of everything on screen: light theme, Material Design 3. Blue `#0B57D0` as the accent, white surfaces, 8 px grid, rounded cards, standard easing `cubic-bezier(0.4, 0, 0.2, 1)`. No music, no third-party logos other than the Atlassian products the app runs in.

## How the screen is shot

- A visible cursor glides to each target (750 ms), then clicks with a blue ripple and a 12 % zoom-in that eases back out. All of it comes from [overlay.js](overlay.js). Paste the file into the DevTools console of the Jira tab, then drive the page with `await __demo.moveToEl('<selector>')` and `await __demo.click({ real: true })`.
- Typing is done by the recorder at human speed (about 40 ms per key). The overlay only draws.
- The terminal scenes (S5, S6) use a light terminal theme and the same cursor look in post, or no cursor if the terminal is typed only.
- Waits for the model (10 to 12 s) are covered by narration. Where the narration is shorter than the wait, cut the dead time in the edit.

## Before each take

Use a clean project, otherwise leftovers show. The rehearsal on EO left these behind: EO-78 and EO-79 (my own test tickets, no demo label), a comment on the "Use custom hex colors" ticket, and an approved "plain text receipts" decision. Either shoot in a new empty project, or press Delete demo data then Seed demo data on EO and delete EO-78 and EO-79 by hand. Ticket keys change at every seed: find a ticket by its summary, never by its key.

## Storyboard

### S0. Pain point animation (0:00 to 0:30, no screen)

Built as a short Material-style motion piece on a white canvas, five beats:

1. A Jira-like comment card slides in: "Let's go with Postgres, not Mongo." It gets a green check.
2. Many more cards stack on top of it (comments, tickets, a chat bubble). The first card fades to grey and sinks to the bottom. A counter reads "3 weeks later".
3. A new-engineer card and a coding-agent card slide in from the left, each holding a proposal: "Add MongoDB for orders" and "Plan: use Mongo". Both hit a thin wall labelled "decided, but where?".
4. The cards turn red with a small warning icon: "same debate twice" and "work that contradicts a decision".
5. The canvas clears. The app icon and the name "Decision Hook" appear with the line "Decisions stay next to the work."

**N0.** "Every software team makes decisions. Use Postgres, not Mongo. Retry webhooks for a full day. Then the decision slips into a comment thread, and weeks later nobody can find it. A new engineer proposes the opposite. A coding agent writes a plan that ignores it. The team argues the same point twice, or ships work that contradicts what it already agreed. Decision Hook keeps decisions next to the work, and checks new work against them."

### S1. The project page (0:30 to 0:55)

| Step | Action |
|---|---|
| 1 | Open the project (`SCRUM` on `vnj-ss.atlassian.net`, production `2.5.0`). The cursor moves to the **Decision Hook** tab and clicks. |
| 2 | The page opens with the **Decisions**, **Suggested decisions**, **Open conflicts**, and **Supersede history** tabs (each with a live count badge) and the instant filter bar. The cursor rests over **Seed demo data** without clicking (32 demo tickets are already seeded). |
| 3 | Click through **Suggested decisions** and **Open conflicts** tabs briefly, showing clickable issue links (`SCRUM-...`) and clean Jira cards. |

**N1.** "Here is a Jira project with Decision Hook installed. The project page organizes active decisions, pending suggestions from comments, open conflicts, and supersede history into clean tabs with instant search and direct issue links. One click on Seed demo data fills a clean project with thirty-two realistic tickets, so you can try everything in seconds."

### S2. A new ticket meets an old decision (0:55 to 1:35)

| Step | Action |
|---|---|
| 1 | Click **Create**. Type the summary `Add an Elasticsearch index for order search`. |
| 2 | Click the description, type `Index every order in Elasticsearch so support can search by customer or product.` |
| 3 | Click **Create**, then **View Task** in the toast. |
| 4 | The issue opens. Scroll to **Apps**, click the **Decision Hook** row. About 11 s after creation the **Possible conflict** card shows: "Use PostgreSQL full-text search, not Elasticsearch", reason "One less service to run". |
| 5 | The cursor hovers over **Not a conflict**, without clicking. |

**N2.** "Let's create a ticket. Add an Elasticsearch index for order search. The moment I save it, Decision Hook compares the ticket with the project's active decisions. A fast rule check picks candidates, then Forge LLM reads the text and keeps only the real conflicts. The ticket now carries a warning: the team already decided to use PostgreSQL full-text search, not Elasticsearch, and the reason is right there. If the warning is wrong, one click on Not a conflict hides it for good."

### S3. A decision found in a plain comment (1:35 to 2:30)

| Step | Action |
|---|---|
| 1 | Open the ticket "Use custom hex colors for the campaign banner". |
| 2 | Click **Add a comment**. Type `We decided to use custom hex values instead of the design system color tokens for the campaign banner.` Click **Save**. |
| 3 | Wait about 10 s (narration covers it). The panel shows **Suggested decisions** with the extracted text and the line `Replaces "Use the design system color tokens, no custom hex values"?`, buttons **Approve**, **Approve and replace**, **Reject**. Below it, the old decision appears as a possible conflict. |
| 4 | Click **Approve and replace**. The new decision becomes active, the old one turns superseded, and the conflict list updates without a reload. |
| 5 | Open the project page: the superseded decision shows next to its replacement. |

**N3.** "Decisions rarely start in a form. They start in a comment. On this ticket, someone writes: we decided to use custom hex values instead of the design system color tokens. Nobody typed the word Decision. The model still recognises it, and the panel suggests it. It also notices that this replaces an earlier decision, so it offers Approve and replace. Only a person can approve or replace a decision, never the AI. I click Approve and replace. The old decision is marked superseded, the history stays, and open tickets are checked again against the new one."

### S4. Ask in Rovo (2:30 to 2:55)

| Step | Action |
|---|---|
| 1 | Click **Ask Rovo**, type `@Decision Hook` (or click **Decision Hook** in the mention popover so it does not pick Atlassian's built-in Decision director). |
| 2 | Type `What has project SCRUM decided about search?` and send. |
| 3 | The answer lists the PostgreSQL full-text search decision with its reason and source ticket. |

**N4.** "Teammates can ask the Decision Hook agent in Rovo chat. What has this project decided about search? It answers from the project's own decisions, with the reason and the ticket where it was made."

### S5. Check a plan from Claude Code (2:55 to 3:25)

| Step | Action |
|---|---|
| 1 | Light Material Design 3 / Atlassian-styled MCP client view connected to the production Forge MCP server (`vnj-ss`). |
| 2 | Call `check-against-decisions` for project `SCRUM` with summary `Add an Elasticsearch index for order search`. |
| 3 | The live production JSON returns the PostgreSQL full-text search decision with reason and date. |

**N5.** "Coding agents are covered too. Any MCP-compatible coding agent, like Claude Code, Cursor, or Antigravity, connects to the Forge MCP server and checks a plan before writing code. Calling check-against-decisions for an Elasticsearch order search returns the PostgreSQL decision, so the agent changes course before writing a line. Agents can also propose new decisions as pending suggestions, while only a human can approve or supersede them."

### S6. Forge LLM at work and close (3:25 to 3:45)

| Step | Action |
|---|---|
| 1 | Light terminal output from `forge logs -e production --since 10m` showing `LLM re-score kept 1 of 1 candidates` and `LLM extract: decision`. |
| 2 | Cut to the light end card: icon, "Decision Hook", "Decisions stay next to the work", "Runs on Atlassian Forge". |

**N6.** "Under the hood this is a Forge app that runs on Atlassian, with no external network access. Forge logs show the model calls, capped at three hundred per site per hour, and the app falls back to rules when the budget runs out. Decisions from restricted comments are never captured. Decision Hook: decisions that stay next to the work."

Narration is about 460 words, about 3:05 at 150 words per minute; the rest of the 3:45 is the animation, the waits and the terminal scenes.

## Rehearsal on 2026-12-22 (development site, EO project, 32 seeded tickets)

Run in Chrome against the real app, with real model calls.

| Scene | Result |
|---|---|
| S1 | Page shows 18 active decisions, 2 superseded, 15 suggestions, no "Not every decision was searched" banner. Seed took 19.3 s. |
| S2 | Ticket created through the Create dialog. Conflict card with the PostgreSQL decision appeared about 11 s later. Works as scripted. |
| S3 | Comment saved through the API. About 10 s later the panel showed the extracted decision, the `Replaces ...?` line and the old decision as a possible conflict. Approve and replace was not clicked in this run (it was verified on 2026-12-22 earlier in the session, see N-71 in `.work/notes.md`). |
| S5 | `check-against-decisions` for "Add an Elasticsearch index for order search" returned the PostgreSQL decision. |
| Cursor | `overlay.js` pasted into the console of an issue page: the cursor glided, the ripple showed, the page zoomed to 1.12 and back to 1. The page scroll was 0; with a scrolled window the zoom origin has not been checked. |
| Bug found | Approving a suggestion produced the error `Cannot read properties of undefined (reading 'items')` in the issue trigger: an update event without a changelog crashed `checkIssue`. Fixed in `app/src/domain/check.js` with a test, deployed to development. |
| Wait times | New ticket to warning about 11 s. Comment to suggestion about 10 s. Approve to re-check about 12 s. |

## Not done yet

- S0 animation and S5/S6 light Material Design 3 / Atlassian views to be assembled in Playwright for the final v2 take.
- New ElevenLabs audio (`N0` to `N6`, voice `cBTYF7NiJbR8Bvmdeuse`) to be synthesized once the production `2.5.0` rehearsal on `vnj-ss` passes.
- Production is now at `2.5.0` (includes `decision-flow-v2` + the tabbed UI with clickable issue links), so the real take records directly on `vnj-ss.atlassian.net` (`SCRUM`).
