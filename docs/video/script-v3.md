# Decision Hook demo video: script v3

Final length 2:20 (the previous cut is 3:31; the contest limit is 5:00). Narration in English, about 300 words. Recorded on production `2.5.0`, `vnj-ss.atlassian.net`, project `SCRUM`.

One story runs through the video: the team chose PostgreSQL search over Elasticsearch, and forgot. The animation, the live ticket, Rovo and the coding agent all use that same decision, so a judge learns one example only.

## Timeline

| Scene | Time | What the judge learns |
|---|---|---|
| S0 Pain point (animation) | 0:00 to 0:22 | Decisions get lost and work contradicts them |
| S1 Title card | 0:22 to 0:28 | What the product is, in one sentence |
| S2 New ticket gets a warning | 0:28 to 0:59 | The core value |
| S3 Plain comment becomes a decision | 0:59 to 1:29 | No form to fill in; a person approves |
| S4 Project page | 1:29 to 1:40 | Everything is in one place |
| S5 Rovo and coding agent | 1:40 to 2:03 | It works outside the ticket too |
| S6 Trust and close | 2:03 to 2:20 | Runs on Atlassian, safe fallback |

## Storyboard and narration

### S0. Pain point animation (22 s)

White canvas, Atlassian blue accent, one idea on screen at a time, at most 8 words per card.

| At | Motion | On-screen text |
|---|---|---|
| 0.0 s | A Jira comment card springs in at the centre, a green check draws itself | "PostgreSQL search, not Elasticsearch." / "One less service to run." |
| 9.6 s | Camera pulls back. Comment cards rain on top; the first card turns grey and sinks to the bottom | Counter rolls: "Day 1" to "Day 90" |
| 13.0 s | Left: an avatar card slides in. Right: a terminal card types its line | "New ticket: Add Elasticsearch" / "Agent plan: set up Elasticsearch" |
| 18.3 s | Both cards hit the buried card. Small shake, both borders turn red, a thin line links all three | "Already decided. Nobody knew." |
| 21.0 s | Cards collapse into one point, which becomes the app icon of S1 (match cut) | none |

**N0.** "Your team makes a decision: PostgreSQL search, not Elasticsearch. One less service to run. It's written down, in a Jira comment. Three months later, nobody remembers. A teammate opens a ticket for Elasticsearch. A coding agent starts planning it. The same debate, all over again."

### S1. Title card (6 s)

App icon, "Decision Hook", line "Decide once. Build on it.", small text "A Jira app on Atlassian Forge". Icon scales from 0.9 to 1, then the card wipes to Jira.

**N1.** "Decision Hook keeps decisions next to the work, and checks new work against them."

### S2. A new ticket meets an old decision (31 s)

| Step | Action | Camera and speed |
|---|---|---|
| 1 | On the board, click **Create** | Click zoom |
| 2 | Summary: `Add an Elasticsearch index for order search` | Typing 2x |
| 3 | Description: `Index every order so support can search by customer or product.` | Typing 4x |
| 4 | Click **Create**, then the link in the toast | Click zoom, page load cut |
| 5 | Scroll the right column to **Apps**, open **Decision Hook** | Normal speed |
| 6 | Wait for the check | Fast-forward 2.5x with badge `warning 13 s after saving` |
| 7 | **Possible conflict** card appears: "Use PostgreSQL full-text search, not Elasticsearch", "One less service to run." | Reading zoom, hold 5 s |
| 8 | Hover the source ticket link, then **Not a conflict** (no click) | Stay in reading zoom |

**N2.** "Here's that same ticket: add an Elasticsearch index for order search. I create it, and do nothing else. Seconds later, the ticket carries a warning. The team already chose PostgreSQL full-text search. Here is the reason, and the ticket where it was decided. Simple rules find the candidates, then Forge LLM keeps only the real conflicts. And if it's wrong, one click dismisses it."

### S3. A plain comment becomes a decision (29 s)

| Step | Action | Camera and speed |
|---|---|---|
| 1 | Open "Use custom hex colors for the campaign banner" (find it by summary) | Hard cut, no loading |
| 2 | Comment: `We decided to use custom hex values instead of the design system color tokens for the campaign banner.` | Typing 3x |
| 3 | Click the blue send icon (its label is **Save**) | Click zoom |
| 4 | Wait for the suggestion | Fast-forward 4x with badge `suggestion 11 s after saving` |
| 5 | **Suggested decisions** card with `Replaces "Use the design system color tokens, no custom hex values"?` | Reading zoom, hold 5 s |
| 6 | Click **Approve and replace** | Click zoom inside the reading zoom |
| 7 | The new decision shows as active, the conflict disappears | Hold 3 s, zoom out |

**N3.** "But nobody fills in a decision log. So Decision Hook reads ordinary comments. Here, someone writes: we decided to use custom hex values instead of the design system color tokens. No form, just a sentence. The app suggests it as a decision, and spots the older one it would replace. AI only suggests. A person decides. I click Approve and replace. The old decision is kept as history, and open tickets are checked again."

### S4. The project page (11 s)

| Step | Action | Camera and speed |
|---|---|---|
| 1 | Hard cut to the loaded **Decision Hook** project tab | The page takes 7 to 10 s to load: never show the spinner |
| 2 | Click **Suggested decisions**, **Open conflicts**, **Supersede history**, about 2.5 s each | Click zoom on the first tab only |
| 3 | Rest on the decision replaced in S3 | Reading zoom |

**N4.** "Every project gets one page: active decisions, suggestions waiting for review, open conflicts, and the history of what replaced what."

### S5. Rovo and the coding agent (24 s)

| Step | Action | Camera and speed |
|---|---|---|
| 1 | Rovo chat, mention `@Decision Hook` and pick **Decision Hook** in the list (the first entry is Atlassian's **Decision director**), then `What has project SCRUM decided about search?` | Typing 3x |
| 2 | Wait for the answer (about 23 s) | Fast-forward 12x with badge |
| 3 | The answer shows the decision, reason and ticket | Reading zoom, hold 3 s |
| 4 | Cut to a real Claude Code terminal, light theme, 20 pt font. Prompt: `Plan an Elasticsearch index for order search in SCRUM. Check it against our decisions first. Reply in 5 short lines.` | Typing 5.6x |
| 5 | The `check-against-decisions` call and its result | Fast-forward 5x with badge, then reading zoom on the PostgreSQL line |
| 6 | Claude Code revises the plan | Hold 3 s |

**N5.** "The same memory works outside the ticket. Ask the agent in Rovo, and it answers with the decision and its reason. And before Claude Code writes a line, it checks the plan over MCP. The answer: the team already decided against this. So the plan changes before the code exists."

The last sentence needs step 6 to happen in the take. If the agent does not revise the plan, end the narration at "against this".

### S6. Trust and close (17 s)

Three cards appear one by one, in sync with the voice: "No external servers", "Restricted comments never captured", "Rules still work without the model". They fold into the end card: icon, name, "Decide once. Build on it.", hold 3 s.

**N6.** "It all runs on Atlassian Forge, with no external servers. Restricted comments are never captured. And if the model is unavailable, the rules still work. Decision Hook. Decide once. Build on it."

## Voice

| Setting | Value |
|---|---|
| Voice | `cBTYF7NiJbR8Bvmdeuse` |
| Model | `eleven_multilingual_v2` |
| `speed` | `0.96` |
| Other voice settings | Model defaults |
| Files | One per block, N0 to N6 |

Do not use `eleven_v4`: it ignores `speed` ([ElevenLabs docs](https://elevenlabs.io/docs/eleven-api/guides/how-to/text-to-speech/migrate-from-openai)).

Generate the voice first, measure each file, then cut the picture to it. Leave 0.4 s of silence between blocks. Never stretch the audio.

## Cursor, zoom and fast-forward

| Effect | Spec |
|---|---|
| Cursor | Black arrow with white edge, 28 px at 1080p, always visible in screen scenes; hide the system cursor |
| Movement | 600 to 750 ms, `cubic-bezier(0.4, 0, 0.2, 1)`, rests 200 ms before a click |
| Click | Blue ripple `#0B57D0`, 520 ms |
| Click zoom | 1.00 to 1.12 in 320 ms around the click point, hold 700 ms, ease back |
| Reading zoom | 1.35 on the card, 500 ms in, used only where the judge must read |
| Between two clicks less than 2 s apart | Stay zoomed; do not bounce |
| Fast-forward | Waits over 1.5 s. Speed 2.5x to 5x, 12x for Rovo. Badge with the speed and the real wait, for example `12x 22 s` |
| Page loads | Hard cut, no spinner |
| Captions | Burned-in English subtitles, one line, bottom centre, clear of the badge |

Take the cursor and ripple from [overlay.js](overlay.js) with `click({ zoom: false })`, and add the zoom in the edit from a log of click times and coordinates. The built-in zoom scales the whole page, which pushed the left side of Jira out of frame in the current cut. Record at 1920x1080 with a device scale factor of 2, so a 1.35 zoom stays sharp.

## Before the take

1. Set Jira to the light theme. The account was in dark theme on 2026-12-22.
2. Press **Seed demo data** (it deletes the old demo tickets first, about 18 s). Repeat before every take: S3 changes the data. Ticket keys change at each seed.
3. Remove test tickets without the `dh-demo` label from an earlier take, or S2 shows duplicates in the lists.
4. Close the sidebar and the floating Rovo button if possible; browser zoom 100 %, no bookmarks bar, notifications off.
5. Run Claude Code in an empty folder with only the production MCP server. In this repository it also called the development server, which returned an error.

## Done when

- Length is between 2:20 and 2:40, and no shot without motion or new information lasts over 5 s.
- The S2 warning is on screen before 1:00.
- Every fast-forward has its badge with the real wait.
- With the sound off, the captions alone still explain the product.
- Rovo, Claude Code and Jira shots are real recordings, not drawn screens.

## Rehearsal on 2026-12-22 (production, `SCRUM`)

| Scene | Result |
|---|---|
| Seed | 32 tickets in 18.1 s; 18 decisions, 15 suggestions, 24 conflicts, 2 superseded |
| S2 | Warning on the ticket at most 7.8 s after creation, with the PostgreSQL decision and its reason |
| S3 | Suggestion with the `Replaces ...?` line after 10.4 s, without a reload. Approve and replace settled in 2.6 s and the conflict disappeared |
| S4 | Page ready in 6.9 s; the replaced decision is listed under Supersede history |
| S5 Rovo | Right answer after 22.9 s. It ends with "not every decision was searched", because the agent reads the newest 20 decisions |
| S5 Claude Code | 15.7 s. It called `check-against-decisions`, refused the Elasticsearch plan and proposed a PostgreSQL one, so the last line of N5 holds |
| Voice | N0 21.0 s, N1 4.1 s, N2 25.4 s, N3 26.6 s, N4 8.3 s, N5 17.7 s, N6 11.8 s (115 s in total) at speed 0.96 |

The final cut uses later takes of the same day: the warning was read 13 s after **Create** (the panel was opened 10 s in), the suggestion came after 11 s, and Rovo answered after 22 s.
