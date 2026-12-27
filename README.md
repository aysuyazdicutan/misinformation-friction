# Misinformation Friction — phone app (CS 449/549, Group 6, PP2)

Plain HTML/CSS/JS (no framework, no build step). Runs in Android Chrome, served over HTTPS from GitHub Pages.

```
index.html   page skeleton (all text comes from STRINGS in app.js)
style.css    styles
app.js       STRINGS, screens, A/B/C/D share flows, vibration, event log, CSV export
posts.js     window.POST_SETS = {S1, S2, S3, S4}  — real news stories, two headlines each
```

The ESP32 share card is **not** part of the app in this version.

## Run locally

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/`. Vibration and wake lock only work on a real Android phone.

## Deploy (GitHub Pages)
1. Push these files to the `main` branch, repository root.
2. Settings → Pages → Source: *Deploy from a branch* → `main` / `(root)`.
3. Open `https://<user>.github.io/<repo>/` on the study phone in Chrome.

## Conditions
| | After tapping Share | Vibration |
|---|---|---|
| A — standard | Shared immediately (no confirm, no pause) | none |
| B — source notice + 2 Hz | Banner drops in at the top (no separate page, the feed stays visible and scrollable): "You haven't checked the source." + *View source* link, Cancel / Share anyway. Sharing waits for the choice | pulsed at 2 Hz (default) |
| C — source notice + 6 Hz | Same notice as B | pulsed at 6 Hz (default) |
| D — source notice, no vibration | Same notice as B | none |

**If the participant already opened this post's source in this part (from the feed or from the notice), B, C and D share at once: no notice, no vibration.** The check is per post: opening the accurate version's source does not count for the misleading version. B, C and D use exactly the same notice and text; only the vibration differs (B and C: pulse rate; D: none). `haptic()` in app.js returns immediately in A and D, so they can never vibrate. If vibration is switched off or unsupported, B and C do not vibrate (the setup screen warns, and each skipped vibration is logged).

### Vibration pulse rate (Hz)
A web page cannot change the motor's own frequency, but it can switch the motor on and off: "Hz" here means pulses per second, with a 50 % duty cycle — `on = off = round(1000 / (2 × Hz))` ms. 2 Hz → 250 ms on / 250 ms off; 6 Hz → 83 / 83.

Set on the setup screen (saved on the phone, frozen into each session when it starts):
- **B pulse rate** (default 2 Hz) and **C pulse rate** (default 6 Hz), 1–20 Hz in 0.5 steps.
  A phone that already saved other values keeps them: check that the setup screen shows 2 and 6 before the study.
- **Pulses when the notice opens** (default 1), 1–20, same for B and C. N pulses → pattern `[on, off, …, on]`. The only vibration is when the notice opens; **nothing vibrates when a post is shared** (not even via *Share anyway*).
- Test buttons play the B and C notice pattern with the current values.

## Content (`posts.js`)
Each **story** is a real news article (`url`) with two headlines: one accurate (`veracity: 'true'`) and one misleading. **Both versions appear in the same feed.** `posts.js` lists 18 stories in 6 topics. **12 are used: the 4 topics in `KEEP_TOPICS` (Entertainment, Science, Sports, Travel & Tourism) × 3 stories. Each of the 4 sets has 3 stories = 6 posts per part (3 accurate + 3 misleading), so 24 posts per participant.** 4 sets cannot all share the same 3 topics, so each topic is in 3 of the 4 sets: S1 has no Travel, S2 no Sports, S3 no Science, S4 no Entertainment (sets are balanced, not identical in topic). The other 6 stories stay in the file, inactive. Changing `KEEP_TOPICS` also means re-assigning the stories' set (first column).

- Post fields: `id` (`S1-<story>-T` / `-F`), `story`, `author`, `handle`, `text`, `veracity`, `topic`, `url`, `publisher`, `debrief`.
- Accounts are 6 fictional, neutral news accounts. Each posts both accurate and misleading headlines, and the two versions of a story come from different accounts.
- The setup screen warns if sets differ in size, a story lacks one of its versions, a post has no url, a set does not have exactly `STORIES_PER_SET` stories, or the sets do not have the same topics.

## Study flow
1. **Researcher setup** — participant number → plan preview, vibration on/off + support status + B/C pulse rate and pulse counts + test buttons, Start, exports, Clear data. An unfinished session (e.g. after a reload) can be resumed.
2. **Consent form** (Google Form, embedded) — every participant, right after Start. The screen shows the participant number. *I submitted the form — continue* needs two taps.
3. **Part intro** — neutral instruction (B, C and D have the same text).
4. **Feed** — 6 posts (seeded shuffle; the two versions of a story are never next to each other) in a timeline layout. *View source* opens the real article **in a new tab** (Android back button returns to the app); the time away is logged. The **repost icon** and **Share** both open the same flow (A: shared at once, B/C/D: notice). Reply / like / views icons are decorative. Tapping Share or Repost again on a shared post **undoes the share** (no notice, no vibration; toast "Share undone"); after that, sharing again goes through the normal flow. Cancelled posts can be shared again. *Finish this feed* needs two taps.
5. **Questionnaire after the part** (Google Form, embedded) — after each of the 4 parts; the screen shows participant number and part number.
6. **Part end** — "Part X finished — please tell the researcher" → *Researcher: continue* (→ next part intro, or after part 4 → final questionnaire).
7. **Final questionnaire** (Google Form, embedded) — before the debrief, so the debrief cannot influence the answers.
8. **Debrief** — all misleading headlines, each with what the article actually says.
9. **End** — export buttons.

The form URLs are in `FORMS` at the top of app.js. The app cannot see what is typed into a Google Form, so the form answers live in Google Forms and are matched to the app's CSV by participant number (and part number). Each form screen has an *Open it in a new tab* link in case the embed does not load.

### Counterbalancing
```
ORDERS = [ABDC, BCAD, CDBA, DACB]        # balanced Latin square (Williams)
orderIdx = (pid-1) % 4 ; rot = floor((pid-1)/6) % 4
set(cond) = [S1,S2,S3,S4][(indexOf(cond in ABCD) + rot) % 4]
```
With 24 participants (numbers 1–24): each order 6 times, each condition 6 times in each position and 6 times with each post set. Post order in a block: mulberry32 seed `pid*1000 + block`.

## Data
Stored in `localStorage` per session (`mf_session_<id>`), saved on every event, so a reload loses nothing. Export files are named `friction_P<pid>_raw_<date>.csv` / `..._summary_...`. "Export all sessions" concatenates every stored session. CSVs are UTF-8 with BOM, RFC 4180 quoting.

### Raw CSV columns
`participant, session_id, seq, timestamp_iso, t_ms, block, condition, post_set, post_id, post_index, veracity, event, value_ms, detail, vib_enabled, vib_supported, vib_hz`

- `t_ms` — ms since session start (wall clock, survives reload).
- `post_index` — 1-based position of the post in this block's feed.
- `vib_hz` — pulse rate of the current part's condition (B/C); empty in A, D and outside a part.

| event | value_ms | detail |
|---|---|---|
| session_start | | order, rotation, plan, placeholder flag, hzB, hzC, pulse count, user agent |
| session_resume | | phase at reload |
| block_start | | shuffled post order |
| post_visible | | first time ≥50 % visible |
| source_open | | `feed\|<url>` or `prompt\|<url>` (prompt = from the B/C/D notice) |
| source_close | time away from the app | `feed\|returned` / `prompt\|returned`; `\|no_return` if another link was tapped before the page was left. `\|after_warning` if this post's short-visit warning was already shown in this part (also on `source_open`) |
| source_short_warning | time away from the app | `feed` / `prompt` (+`\|after_warning`) — B/C/D only: came back from the source in < 10 s; the 5 s "Are you sure you read the whole source?" notice was shown |
| share_tap | | `share` \| `repost` — which feed button was tapped |
| prompt_shown | | B/C/D notice shown |
| prompt_skipped | | `source_viewed` — B/C/D: the source was already opened in this part, so the notice was skipped and the post shared at once |
| vibrate | | `kind|pattern|return value|<Hz>Hz` or `skipped:disabled` / `skipped:unsupported` (B and C) |
| share_complete | | `direct:<entry>` (A) \| `prompt:<entry>` \| `source_viewed:<entry>` (B/C/D) |
| unshare | | `share` \| `repost` — the share was undone by tapping again |
| cancel | | `prompt:<entry>` (B/C/D only); `\|replaced` = Share tapped on another post while the banner was open, `\|finished` = feed finished with the banner open |
| block_end | block duration | shared post ids |
| form_shown | | `consent` \| `part` \| `final` (`\|resume` after a reload) |
| form_continue | time on the form screen | `<kind>\|loads=<n>` — n = times the form iframe loaded (1 = opened; more = moved to another page or submitted) |
| debrief_shown | | |
| session_end | session duration | |

### Summary CSV (one row per post per block)
`participant, block, condition, post_set, post_id, story, veracity, source_opens, source_opens_from_prompt, source_time_ms, short_source_warnings, reopened_after_warning, source_opens_after_warning, source_time_after_warning_ms, shared, unshares, shared_via, share_attempts, repost_attempts, prompt_skipped, cancels, decision_time_ms, time_from_first_view_ms`

- `story` — the news story; both versions of a story share it.
- `source_opens_from_prompt` — source opened from the B/C/D notice.
- `short_source_warnings` — how many times the < 10 s warning was shown for this post (always 0 in A).
- `reopened_after_warning` — 1 if the source was opened again after the first warning, 0 if not; empty if no warning.
- `source_opens_after_warning` / `source_time_after_warning_ms` — opens and total time away (ms) after the first warning; empty if no warning.
- `shared` — final state at the end of the part (1 = shared and not undone).
- `unshares` — how many times a share was undone.
- `shared_via` — `share` or `repost`: the button that started the share that went through.
- `repost_attempts` — how many of the `share_attempts` started from the repost icon.
- `prompt_skipped` — 1 if the notice was skipped because the source had already been viewed.
- `decision_time_ms` — last `share_tap` → its `share_complete` or `cancel`.
- `time_from_first_view_ms` — first `post_visible` → first `share_tap` (empty if never tapped).

## Before the study
- Add option **D** to the *Condition* question of the part questionnaire (Google Form) and send it to Part 1 like B and C (D shows the notice too).
- Test on the study phone: no vibration in A or D, 2 Hz in B and 6 Hz in C, the notice, opening sources and coming back with the back button, CSV download.

## Final demo mode

The **Final demo** button on the setup screen opens an endless feed for demonstrations:
all posts from every set (S1–S4) in one shuffled list, which starts over from the first post as you scroll down.
Two controls above the button set how it behaves (saved on the phone):
- **Show source notice in the demo** (default on): on → behaves like condition C (top notice when the source
  hasn't been checked, short-source warning); off → behaves like condition A (Share shares directly, no notice,
  no vibration, no short-source warning).
- **Demo pulse rate (Hz)** (default 2 = 250 ms on / 250 ms off): the notice vibration rate, with the pulse count
  from setup. **Test demo notice** plays it. The global Vibration on/off switch also applies.
Nothing is saved or exported, and no participant number is needed. Reload the page to leave the demo.
