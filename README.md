# Micro Wins

A tiny daily game for building good habits. Built as a web app so it can be saved to an iPhone home screen.

## Run it

```bash
npm install
npm run dev        # opens a local server, also reachable from your phone on the same Wi-Fi
npm run build      # makes the production site in dist/
npm run preview    # serves dist/ locally
```

## What is in Phase 1

- Tonight: a 14-question check-in (never two drain questions in a row), points, bonus, streak.
- Quests: weekly quests that fill from the check-in, a Christmas event (15 Nov to 25 Dec), a co-op quest.
- Guide, Rewards (confirm before spending, "ready to enjoy" list), Trophies (lifetime points).
- Us: the in-app questionnaire (About her, For me, Your side), reward suggestions from the answers,
  settings, a backup you can copy and restore, and a test mode that skips days.
- Points and answers are saved on the phone. Cloud save comes in Phase 3.
- Animation (GSAP), sound (Howler) and vibration are wired up. They use your files when present.

## Where things live

| To change | Edit |
| --- | --- |
| Check-in questions and points | src/data/questions.ts |
| Quests | src/data/quests.ts |
| Rewards in the shop | src/data/rewards.ts |
| Trophies | src/data/trophies.ts |
| Questionnaire questions | src/data/setup.ts |
| How answers become reward ideas | src/data/suggest.ts |
| Colours and layout | src/style.css |
| Your art and sounds | public/assets (see the README there) |

## Put it on the internet for free

1. Create a repository on GitHub and push this folder to its `main` branch.
2. Repository Settings, Pages, Source: GitHub Actions. The included workflow builds and publishes it.
3. On her iPhone, open the link in Safari, tap Share, then Add to Home Screen.

Cloudflare Pages or Netlify also work: build command `npm run build`, output folder `dist`.

## iPhone notes

- Sound starts after her first tap. The silent switch can mute it.
- Vibration is an experiment on iPhone. Use Us, Settings, Test it on a real iPhone.
- Installing from Safari keeps the app full screen with its own icon.
