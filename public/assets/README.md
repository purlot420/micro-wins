# Your art and sounds

Drop files in `img/` and `audio/`. Names matter: the app looks for these exact names and
falls back to emoji or silence when a file is missing. No code changes are needed.
After adding files, restart `npm run dev` (it rescans on start).

## Images (public/assets/img)
PNG or WebP with a transparent background, at 2x the size shown.

| Name | Used for |
| --- | --- |
| question_<id>.png | Check-in question art. ids: move, cook, ff, dance, water, soda, read, veg, new, late, out, calm, friend, sleep |
| cat_<name>.png | Category icons: cat_move, cat_fuel, cat_calm, cat_rest, cat_mind, cat_care, cat_drain |
| reward_<id>.png | Reward icons. ids are in src/data/rewards.ts, for example reward_massage.png |
| quest_<id>.png | Quest icons: quest_warrior, quest_potion, quest_bard, quest_tales, quest_unknown, quest_xmas, quest_party |
| trophy_<id>.png | trophy_novice, trophy_ranger, trophy_hero, trophy_dragon, trophy_archmage, trophy_legend |

App icons live in `public/icons` (icon-192.png, icon-512.png, apple-touch-icon.png at 180x180).

## Sounds (public/audio, .m4a or .mp3)
ui_tap, tab_switch, answer_yes, answer_no, answer_drain, points_tick, points_collect,
bonus_sparkle, streak_up, quest_progress, quest_claim, trophy_unlock, chest_open,
reward_redeem, denied, toast, gift_reveal, music_main (loop).
