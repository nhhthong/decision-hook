# Decision Hook: demo video script

Target length 4:40, hard limit 5:00. English narration, no music. Recorded on the second site (`vnj-ss`, production 2.2.0), so the video shows what a judge installs.

## Style

- Fast and short. One idea per scene, no dead air.
- The cursor is drawn on the page and glides between targets (ease-in-out, 0.5 to 0.8 s per move).
- Zoom: about 0.5 s before each click the view eases in to 1.25x, centred on the target. It eases back 0.4 s after the click.
- A soft click sound plays on every mouse press. It is generated with `ffmpeg` (a 40 ms sine burst), so no licensed audio is used.
- No music, no logos or intro cards from other brands. Only the products' own screens appear (Jira, Rovo, a terminal).

## How voice and screen stay in step

1. Each narration line below is one audio clip. Generate the clips first (ElevenLabs), then read each clip's length with `ffprobe`.
2. The screen recording is driven by a timeline built from those lengths. Each cue is `{start, action, clip}`: the action starts 0.3 s before the clip starts, and the next cue waits until the clip ends.
3. The click sound is placed at the recorded time of each mouse press. The final video is one `ffmpeg` mux of picture, narration and click track.
4. If a clip is longer than its action, the screen holds. If the action is longer, the line is cut or the action is sped up. The script must still fit 5:00.

## Setup before recording

- Project `SCRUM` on `vnj-ss` holds only the seed data (SCRUM-4, 5, 6). The test decisions from the MCP check are gone. This needs **Delete demo data**, then **Seed demo data**. Deleting is the user's call.
- Viewer is signed in as the second account, window 1920x1080, browser zoom 100%, dark theme off, notifications closed.
- LLM re-score switch is off at the start of scene 3.
- Claude Code is connected to the production server (`decision-hook-site2`) and the tools are enabled in Connected apps.
- A terminal runs `forge logs -e production` for scene 3.

## Scenes

### 1. The problem (0:00 to 0:25)

| Screen | Narration |
|---|---|
| Open SCRUM-4. Cursor drifts to the comment "Decision: Use REST, not GraphQL, for the public partner API". Slow zoom to 1.15x. | "Teams decide things in Jira comments, then forget them." |
| Hold on the comment. | "Months later someone proposes the opposite, or a coding agent writes it. Nobody remembers why we chose REST over GraphQL." |
| Cut to the issue panel on the right, Decision Hook visible. | "Decision Hook is a Forge app that keeps those decisions where the work happens, and warns when new work goes against them." |

### 2. Capture a decision (0:25 to 1:05)

| Screen | Narration |
|---|---|
| Create issue "Pick a database for orders". Cursor to the comment box, zoom, click. | "A decision starts as an ordinary comment." |
| Type `Decision: Use PostgreSQL for the orders service`. Zoom on **Save**, click. | "Type Decision, a colon, and the choice. Save." |
| Panel refreshes and shows the active decision with author and date. Zoom on the panel. | "The issue panel lists it as an active decision, with who decided and when." |
| Cursor passes over **Record decision**. | "There is also a Record decision button, and the Rovo agent and MCP can record one too." |

### 3. A new issue goes against a decision (1:05 to 2:25)

| Screen | Narration |
|---|---|
| Create issue "Expose orders through a GraphQL endpoint", label `api`. Click **Create**. | "Now someone files an issue that goes against it." |
| Panel shows **Possible conflict** with the REST decision, its reason and author. Zoom on the card. | "Decision Hook compares it with the active decisions, using labels, components and keywords. The panel shows a possible conflict, with the decision, the reason and who made it." |
| Cursor moves to **Not a conflict**, zoom, hover only, no click. | "For a false alarm, one click on Not a conflict hides that pair for good." |
| Open the project page **Decision Hook**. Zoom on the switch **Re-score conflicts with an LLM**, click to turn it on. | "On the project page an admin can switch on an LLM re-score. It is off by default." |
| Create a second issue "GraphQL gateway for mobile", then cut to the terminal running `forge logs -e production`. Zoom on the line `LLM re-score kept N of M candidates`. | "The app sends the top three candidates the viewer can see, plus the issue text, to the Claude model Atlassian hosts through the Forge LLM module. The model drops the ones that don't really conflict. Here the log shows how many it kept." |
| Back to the project page, click the switch off. | "Turn it off and nothing leaves Jira." |

### 4. Ask Rovo (2:25 to 3:05)

| Screen | Narration |
|---|---|
| Click **Ask Rovo**, open the agent picker, choose **Decision Hook**. | "Decisions are also one question away in Rovo chat." |
| Click the starter "What has this project decided?". Result lists decisions. Zoom on the first two. | "I pick the Decision Hook agent and ask what this project has decided. It lists them, with the issue, the date and the reason." |
| Type "Why did we change the webhook retry?". Zoom on the answer. | "When a decision was replaced, it says so and names what replaced it." |

### 5. Claude Code over MCP (3:05 to 4:10)

| Screen | Narration |
|---|---|
| Terminal with Claude Code. Type: "Add an endpoint for partner orders. Check the team's decisions first." | "Coding agents don't read Jira. Decision Hook exposes three tools over MCP, so they can." |
| Claude Code calls `check-against-decisions`. Zoom on the returned match. | "Before writing code, Claude Code calls check-against-decisions with the task, and gets back the REST-not-GraphQL decision." |
| Claude Code answers that it will build a REST endpoint. | "So it builds a REST endpoint." |
| Claude Code calls `record-decision` on the new issue. | "Then it calls record-decision to log what it chose." |
| Cut to Jira, reload the issue, zoom on the new decision in the panel. | "A moment later the decision shows up in the Jira panel." |
| Cut to Connected apps, the **Expose tools to MCP-compatible apps** switch. | "A site admin turns the tools on in Connected apps, and the tools run as the app, inside one project." |

### 6. Close (4:10 to 4:40)

| Screen | Narration |
|---|---|
| README top, cursor on the install link. | "Decision Hook runs on Forge with no external network calls and four scopes. Data is stored per site." |
| Scroll to the Forge modules table, slow zoom on it. | "It uses an issue panel, a project page, triggers, the LLM module, a Rovo agent and a Rovo MCP server." |
| Back to the issue panel. | "Install it from the link in the README, and the next time someone asks why, the answer is already there." |

## Length check

Spoken at 150 words per minute, plus the time actions need. Update after the final wording.

| Scene | Window | Narration words | Speech at 150 wpm |
|---|---|---|---|
| 1 | 0:25 | 51 | 0:20 |
| 2 | 0:40 | 46 | 0:18 |
| 3 | 1:20 | 119 | 0:48 |
| 4 | 0:40 | 46 | 0:18 |
| 5 | 1:05 | 77 | 0:31 |
| 6 | 0:30 | 58 | 0:23 |
| Total | 4:40 | 397 | 2:39 |

The windows leave about two minutes for cursor moves, typing and page loads. If the rehearsal shows the actions run shorter, shrink the windows and the video gets shorter, not the narration.

## Rehearsal notes

To fill after the rehearsal on `vnj-ss`. Each failed step gets the owning ticket.

- Not run yet.

## Open checks

- Scene 3 needs a log line from production. `forge logs -e production` has not been tried for the LLM re-score line yet.
- Scene 5 needs the real Claude Code run to behave as scripted. If it does not call `check-against-decisions` first, the prompt changes, not the screen.
- Voice terms: check the ElevenLabs plan allows the video's use before uploading.
