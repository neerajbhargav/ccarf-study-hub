# CCAR-F Study Hub

A free study hub for the **Claude Certified Architect – Foundations (CCAR-F)** exam. Set your exam date and you get a dated six-day plan, ten study texts, sixteen vetted videos with start times, a 72-question practice exam, a mistake diary and an exam-day checklist. Sign in with a name and a passphrase and your progress follows you to every device.

**Live:** https://ccarf-study-hub.vercel.app

> Unofficial. Not affiliated with or endorsed by Anthropic. Built against the public exam guide, version 1.2 (December 2026). When anything here disagrees with the official guide, the guide wins.

## What is in it

| Section | What you get |
|-|-|
| Today | Countdown, today's checklist, plan progress, practice accuracy by domain, a booking reminder until you mark the seat booked |
| Plan | Six days ending on your exam date, about 14 desk hours plus 3 hours of audio, with a go/no-go gate after two timed mocks |
| Learn | Ten texts: the blueprint and answer-key rules, one text per domain, playbooks for the six scenarios, a rapid review, NotebookLM prompts and the full plan with two hands-on labs |
| Watch | Sixteen videos checked against guide v1.2, each with the minutes worth watching and a playback speed |
| Practice | 60 original scenario questions (weighted like the exam) and the 12 official samples. Modes: official samples, domain drill, 40-question timed simulation, full 60-question bank, retry my misses. Strike-out, flags, keyboard shortcuts, per-domain results |
| Mistake diary | One line per miss: the trap, the rule, the domain. Review it the night before |
| Exam day | Check-in, pacing and the rules that decide close calls |

It installs as an app (PWA) and works offline after the first visit.

## Exam facts the plan is built on

- 60 multiple-choice questions in 120 minutes, scenario based. Each sitting draws 4 of 6 scenarios at random.
- Scaled score from 100 to 1,000. Pass at 720.
- Domain weights: D1 agentic architecture 27%, D2 tools and MCP 18%, D3 Claude Code configuration 20%, D4 prompts and structured output 20%, D5 context and reliability 15%.
- Delivered by Pearson VUE, online (OnVUE) or at a test center. Registration runs through Anthropic Partner Academy.

Check the [official certification page](https://anthropic-partners.skilljar.com/page/partner-certifications) before you book; details can change.

## Accounts and privacy

- No account is needed. Without one, everything saves in your browser.
- An account is a name plus a passphrase (8 characters or more). There is no email, so there is no email reset: let your browser or password manager save the passphrase.
- The server stores your name, a salted scrypt hash of your passphrase and your progress. Storage keys are HMAC hashes, so names do not appear in file paths. Sessions are signed, HttpOnly cookies.
- Progress is local first. Every change saves on the device, then syncs in the background. Two devices merge per item (the newer change wins), so nothing you did offline is lost.
- Account settings let you download your data as JSON, import it back, change the passphrase (other devices sign out) or delete the account and everything in it.
- No analytics, no ads, no third-party scripts. YouTube thumbnails load from `i.ytimg.com`.

## Content and attribution

- The 12 official sample questions are reproduced from Anthropic's public exam guide v1.2 (section 9) with attribution, for practice. The other 60 questions and all study texts are original.
- Videos belong to their creators and open on YouTube.
- No exam dumps, recalled questions or NDA material. The exam's candidate agreement forbids sharing live exam content; please do not open issues or pull requests with it.

## Run it locally

Needs Node 20 or later.

```bash
npm install
npm run dev        # http://127.0.0.1:8792, accounts stored in .data/
npm test           # merge rules and the auth/progress API
```

`npm run build` renders `content/texts/*.md` into `public/data/texts.json` and copies the question bank. `npm run icons` redraws the app icons.

## Deploy your own

1. Import the repo into Vercel (or run `vercel` from the folder). No framework preset is needed; `vercel.json` sets the build.
2. Create a **Blob** store (Storage, Blob, private access) and connect it to the project. That adds `BLOB_READ_WRITE_TOKEN`.
3. Add `SESSION_SECRET`: any random string of 32 or more characters, for example `openssl rand -base64 48`. Changing it signs everyone out.
4. Deploy. `GET /api/auth` answers with `"accounts": true` once storage and the secret are in place.

Without a Blob token the API falls back to files in `.data/`, which is only for local development.

## How it is built

- Plain HTML, CSS and ES modules. No framework and no client dependencies.
- Two serverless functions: `api/auth.js` (sign up, sign in, sign out, change passphrase, delete) and `api/progress.js` (read and merge progress with ETag compare-and-swap retries).
- `lib/storage.js` talks to private Vercel Blob, or the filesystem in development.
- `public/js/merge.js` is shared by the browser and the server, so both merge progress the same way.

```
api/            serverless functions
lib/            auth helpers and storage
content/        study texts (Markdown) and questions.json
public/         the app: index.html, css/, js/, icons/, sw.js
scripts/        build, dev server, icon generator
test/           node:test suites
```

## License

MIT. See [LICENSE](LICENSE). The official sample questions remain Anthropic's material and are not covered by this license.
