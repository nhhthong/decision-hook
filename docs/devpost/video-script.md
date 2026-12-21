# Decision Hook: demo video script

Target length 4:40, hard limit 5:00. Narration is paced for easy listening (see Voice and pace). English narration, no music. Recorded on the second site (`vnj-ss`, production 2.2.0), so the video shows what a judge installs.

## Style

- Fast and short. One idea per scene, no dead air.
- The cursor is drawn on the page and glides between targets (ease-in-out, 0.5 to 0.8 s per move).
- Zoom: about 0.5 s before each click the view eases in to 1.25x, centred on the target. It eases back 0.4 s after the click.
- A soft click sound plays on every mouse press. It is generated with `ffmpeg` (a 40 ms sine burst), so no licensed audio is used.
- No music, no logos or intro cards from other brands. Only the products' own screens appear (Jira, Rovo, a terminal).

## Voice and pace

- Pace: about 125 words per minute, slower than normal speech. Set the ElevenLabs voice speed to 0.9 to 0.95 and listen before accepting a take.
- One sentence per audio clip, 14 words at most. Clips are generated one by one, so the gap between sentences is set by the timeline, not by the voice.
- Gaps: 0.5 s between sentences, 0.8 s between scene beats, and no speech while a page loads.
- Voice: calm and warm, a conversational narrator, not an announcer. Neutral English accent. Try two voices on scene 1 and pick one.
- Settings to start from: stability 0.55, similarity 0.75, style 0 to 0.15. Raise stability if the voice sounds unsteady between clips.
- Stress the key noun in each sentence (decision, conflict, tools), and let the voice drop a little on the last word.
- Plain words and short sentences. Tool names are spoken as plain words ("check against decisions").
- Acronyms are written with spaces in the text sent to the voice, so they are spelled out: "M C P", "L L M". "REST" is read as the word "rest", and "GraphQL" as "graph Q L".
- The screen leads the voice. The action lands about 0.3 s before the word that names it, and the voice waits while the page changes.

## How voice and screen stay in step

1. Each narration line below is one audio clip. Generate the clips first (ElevenLabs), then read each clip's length with `ffprobe`.
2. The screen recording is driven by a timeline built from those lengths. Each cue is `{start, action, clip}`: the action starts 0.3 s before the clip starts, and the next cue waits until the clip ends.
3. The click sound is placed at the recorded time of each mouse press. The final video is one `ffmpeg` mux of picture, narration and click track.
4. If a clip is longer than its action, the screen holds. If the action is longer, the line is cut or the action is sped up. The script must still fit 5:00.

## Setup before recording

- Project `SCRUM` on `vnj-ss` holds only the seed data. Done on 2026-12-21: **Delete demo data**, then **Seed demo data**, which created SCRUM-20, SCRUM-21 and SCRUM-22. The test decisions from the MCP check went with the old issues. Reseed again before the final take if a rehearsal adds data.
- Viewer is signed in as the second account, window 1920x1080, browser zoom 100%, dark theme off, notifications closed.
- LLM re-score switch is off at the start of scene 3.
- Claude Code is connected to the production server (`decision-hook-site2`) and the tools are enabled in Connected apps.
- A terminal runs `forge logs -e production` for scene 3. The log line appears about 3 s after the issue is created.
- Scene 5 runs in a clean demo folder that holds a tiny REST service and has only one MCP server, `decision-hook`, signed in to `vnj-ss`. Do not record inside this repository (see rehearsal notes).
- Remove the three rehearsal issues SCRUM-23, SCRUM-24 and SCRUM-25 (they carry the PostgreSQL decision and two conflicts) and run **Delete demo data**, **Seed demo data** again. The user decides on the deletion.

## Scenes

Each quoted line is one audio clip.

### 1. The problem (0:00 to 0:30)

| Screen | Narration |
|---|---|
| Open the issue that holds the REST decision (SCRUM-4 in the first seed, SCRUM-20 after the reseed). Cursor drifts to the comment "Decision: Use REST, not GraphQL, for the public partner API". Slow zoom to 1.15x. | "Teams decide things in Jira comments." "Then they forget." |
| Hold on the comment. | "Months later, someone proposes the opposite." "Or a coding agent builds it." "Nobody remembers why we chose rest over graph Q L." |
| Move to the issue panel on the right, Decision Hook visible. | "Decision Hook keeps those decisions where the work happens." "And it warns you when new work goes against them." |

### 2. Capture a decision (0:30 to 1:10)

| Screen | Narration |
|---|---|
| Create issue "Pick a database for orders". Cursor to the comment box, zoom, click. | "A decision starts as a normal comment." |
| Type `Decision: Use PostgreSQL for the orders service`. Zoom on **Save**, click. | "Type Decision, a colon, then the choice." "Save it." |
| Wait 3 s, reload the page (the panel does not refresh by itself, see rehearsal notes), scroll to the panel. Zoom on the active decision with author and date. | "The issue panel shows it as an active decision." "You see who decided, and when." |
| Cursor passes over **Record decision**. | "You can also use the Record decision button." "Rovo and M C P can record decisions too." |

### 3. A new issue goes against a decision (1:10 to 2:30)

| Screen | Narration |
|---|---|
| Create issue "Expose orders through a GraphQL endpoint", label `api`. Click **Create**. | "Now someone files an issue that goes against it." |
| Panel shows **Possible conflict** with the REST decision, its reason and author. Zoom on the card. | "Decision Hook compares it with the active decisions." "It uses labels, components and keywords." "The panel shows a possible conflict." "You see the decision, the reason, and who made it." |
| Cursor moves to **Not a conflict**, zoom, hover only, no click. | "For a false alarm, click Not a conflict." "That pair stays hidden." |
| Open the project page **Decision Hook**. Zoom on the switch **Re-score conflicts with an LLM**, click to turn it on. | "On the project page, an admin can turn on an L L M re-score." "It is off by default." |
| Create a second issue "GraphQL gateway for mobile", then cut to the terminal running `forge logs -e production`. Zoom on the line `LLM re-score kept N of M candidates`. | "With it on, the app sends the top three candidates to a Claude model hosted by Atlassian." "The model drops the ones that don't really conflict." "The log shows how many it kept." |
| Back to the project page, click the switch off. | "Turn it off, and no text goes to a model." |

### 4. Ask Rovo (2:30 to 3:05)

| Screen | Narration |
|---|---|
| Click **Ask Rovo**, open the agent picker, choose **Decision Hook**. | "You can also just ask." "In Rovo chat, I pick the Decision Hook agent." |
| Click the starter "What has this project decided?". Result lists decisions. Zoom on the first two. | "I ask what this project has decided." "It lists each decision, with the issue, the date and the reason." |
| Type "Why did we change the webhook retry?". Zoom on the answer. | "When a decision was replaced, it says so." "And it names what replaced it." |

### 5. Claude Code over MCP (3:05 to 4:05)

| Screen | Narration |
|---|---|
| Terminal with Claude Code. Type: "Add an endpoint for partner orders, tracked in SCRUM-25. Check the team's decisions first, and record the decision you make." | "Coding agents don't read Jira." "Decision Hook gives them three tools over M C P." |
| Claude Code calls `check-against-decisions`. Zoom on the returned match. | "Before writing code, Claude Code checks the task against the decisions." "It finds the rest decision." |
| Claude Code answers that it will build a REST endpoint, then calls `record-decision` on the new issue. | "So it builds a rest endpoint." "Then it records what it chose." |
| Cut to Jira, reload the issue, zoom on the new decision in the panel. | "A moment later, the decision appears in Jira." |
| Cut to Connected apps, the **Expose tools to MCP-compatible apps** switch. | "A site admin turns the tools on in Connected apps." "They run as the app, inside one project." |

### 6. Close (4:05 to 4:40)

| Screen | Narration |
|---|---|
| README top, cursor on the install link. | "Decision Hook runs on Forge." "It makes no external network calls, and asks for four scopes." |
| Scroll to the Forge modules table, slow zoom on it. | "It uses an issue panel, a project page, triggers, the L L M module, a Rovo agent, and an M C P server." |
| Back to the issue panel. | "Install it from the link in the README." "Next time someone asks why, the answer is already there." |

## Length check

Speech time is words at 125 per minute plus 0.5 s after every sentence. The windows are the scene lengths in the headings.

| Scene | Window | Words | Sentences | Speech time |
|---|---|---|---|---|
| 1 | 0:30 | 50 | 7 | 0:28 |
| 2 | 0:40 | 48 | 7 | 0:27 |
| 3 | 1:20 | 113 | 13 | 1:01 |
| 4 | 0:35 | 47 | 6 | 0:26 |
| 5 | 1:00 | 69 | 9 | 0:38 |
| 6 | 0:35 | 57 | 5 | 0:30 |
| Total | 4:40 | 384 | 47 | 3:28 |

Scene 1 has little slack (28 s of speech in 30 s). The other scenes leave 10 to 40 s for cursor moves, typing and page loads. If a rehearsal shows the actions are shorter, shrink the windows; the video gets shorter and the narration stays the same.

## Rehearsal notes

Run on 2026-12-21 against `vnj-ss` (production 2.2.0), Rovo on, signed-in second account. Scene 5 ran as a headless Claude Code session. Every scene works end to end. These steps failed or need care:

| # | Scene | What happened | Owner |
|---|---|---|---|
| 1 | 2 | After saving a `Decision:` comment the panel still said "No decisions yet". The decision showed after a page reload (about 30 s later; the first look was 5 s after the save). The panel does not refresh by itself. | #22 and #53 (panel states). Not fixed here; the video reloads the page. |
| 2 | 3 | The conflict card appeared on the new issue after opening it (16 s after creation). It needs a page load, not a live update. | Same as above |
| 3 | 3 | Log line `LLM re-score kept 1 of 1 candidates` appeared in `forge logs -e production` 3 s after the issue was created, with the switch on. It keeps 1 of 1, so the video cannot show the model dropping a candidate. | None, works |
| 4 | 4 | The Rovo agent answered "Why did we change the webhook retry?" correctly: reason, date, issue, and the decision it replaced. The full answer took about 20 s to stream. | None. Cut or speed up the wait in the edit. |
| 5 | 5 | In this repository Claude Code tried the development server first (same URL, other site) and got "There is no project with that key that the caller can browse", then used `decision-hook-site2` and called `check-against-decisions` and `get-decisions-for`. It found the REST decision. It did not build or record anything, because this repo has no place for a partner orders endpoint. The run took 46 s. | Video setup, not the app. Use a clean demo folder with one server. |
| 6 | all | Typing with no focused field sent the keys to Jira as shortcuts (`c` opened Create issue). The Create dialog moves its buttons when the assignee fills in. | Recording script: focus fields with selectors, not coordinates. |
| 7 | 1 | The seed comment on the REST decision is authored by `decision-hook`, not by a person. The Decision Hook panel sits below Details, so it needs a scroll. | None. Add a scroll to the scene. |

Not rehearsed: `record-decision` inside the Claude Code run (it ran earlier in #66, N-55), and the scene 6 README scroll.

## Open checks

- Build the clean demo folder for scene 5 and run it once more with `record-decision`.
- Voice terms: check the ElevenLabs plan allows the video's use before uploading.
- The user approves the script.
