# Micro Wins: art and sound checklist

Put pictures in `public/assets/img/` and sounds in `public/assets/audio/`.
Create the two folders if they do not exist. A missing file is fine: the app shows the emoji (or stays silent) instead,
so you can add files one at a time.

After adding files: restart `npm run dev`, then commit and push to put them on the live site.

## How the size works

- Export each picture at its **true pixel size**, tightly cropped to the art. Do not scale it up.
- Format: **PNG with a transparent background**. Not WebP or JPG (they blur hard pixel edges).
- Every picture in the app is drawn at the same scale: one art pixel = 2 screen pixels (set by `PIXEL` in `src/fx/pixel.ts`).
- Larger canvas = bigger on screen. If a picture is bigger than its slot it overflows instead of shrinking.

| Used for | File prefix | Recommended size | Maximum | Shows at about |
| --- | --- | --- | --- | --- |
| Check-in question art | `question_` | 42x42 | 46x46 | 84 px |
| Category icon (small tag) | `cat_` | 8x8 | 8x8 | 16 px |
| Reward icon | `reward_` | 18x18 | 22x22 | 36 px |
| Quest icon | `quest_` | 18x18 | 22x22 | 36 px |
| Trophy icon | `trophy_` | 18x18 | 22x22 | 36 px |

App icon on the phone home screen is separate: `public/icons/` (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png` at 180x180).
These are normal pictures, not pixel scaled.

## Pictures to make

### 1. Question art, 42x42 (25 files, the most seen screen: do these first)

| File | Question |
| --- | --- |
| `question_move.png` | Move your body for 20 minutes |
| `question_cook.png` | Cook your own food |
| `question_ff.png` | Fast food (drain) |
| `question_dance.png` | Dance or move to music |
| `question_water.png` | Drink 6 glasses of water |
| `question_soda.png` | Sugary drinks (drain) |
| `question_read.png` | Read for 15 minutes |
| `question_veg.png` | Fruit or veg |
| `question_new.png` | Try something new |
| `question_late.png` | Late-night snack (drain) |
| `question_out.png` | 10 minutes of fresh air |
| `question_calm.png` | Something calming |
| `question_friend.png` | Talk to someone who feels good |
| `question_sleep.png` | Bed at a kind hour |
| `question_create.png` | Make or create something |
| `question_knee.png` | Gentle knee exercises |
| `question_music.png` | Listen to music you love |
| `question_kind.png` | Do something kind for someone |
| `question_thanks.png` | One thing you are grateful for |
| `question_tidy.png` | Tidy or sort one small thing |
| `question_bed.png` | Make your bed |
| `question_dishes.png` | Dishes or a bit of laundry |
| `question_plan.png` | Plan one thing for tomorrow |
| `question_screen.png` | 30 minute break from screens |
| `question_journal.png` | Write down a thought or how the day felt |

### 2. Category icons, 8x8 (7 files)

`cat_move.png`, `cat_fuel.png`, `cat_calm.png`, `cat_rest.png`, `cat_mind.png`, `cat_care.png`, `cat_drain.png`

### 3. Trophy icons, 18x18 (6 files)

| File | Trophy | Unlocks at |
| --- | --- | --- |
| `trophy_novice.png` | Novice Adventurer | 100 points |
| `trophy_ranger.png` | Seasoned Ranger | 500 points |
| `trophy_hero.png` | Hero of the Realm | 1,000 points |
| `trophy_dragon.png` | Dragon Tamer | 2,500 points |
| `trophy_archmage.png` | Archmage of Habits | 5,000 points |
| `trophy_legend.png` | Legend of the Realm | 10,000 points |

### 4. Quest icons, 18x18 (8 files)

| File | Quest |
| --- | --- |
| `quest_warrior.png` | Wandering Warrior (move) |
| `quest_potion.png` | Potion Master (cook) |
| `quest_bard.png` | Bard's Dance Break (dance) |
| `quest_tales.png` | Keeper of Tales (read) |
| `quest_knees.png` | Gentle Strength (knee exercises) |
| `quest_unknown.png` | Path of the Unknown (new thing) |
| `quest_xmas.png` | Christmas Countdown |
| `quest_party.png` | Party Quest (together) |

### 5. Reward icons, 18x18 (18 files)

| File | Reward |
| --- | --- |
| `reward_massage.png` | 15-minute massage |
| `reward_dishes.png` | I do the dishes tonight |
| `reward_groceries.png` | I do the grocery shop |
| `reward_book.png` | A new book |
| `reward_breakfast.png` | Breakfast in bed |
| `reward_hp-night.png` | Harry Potter movie night |
| `reward_fantasy-marathon.png` | Fantasy marathon night |
| `reward_tabletop.png` | Tabletop adventure night |
| `reward_coop-game.png` | Co-op game evening |
| `reward_dance-party.png` | Living room dance party |
| `reward_new-thing-day.png` | New-thing day |
| `reward_dance-class.png` | Dance class together |
| `reward_new-game.png` | A new game or DLC |
| `reward_spa-weekend.png` | Spa weekend |
| `reward_tree.png` | Pick out the tree together |
| `reward_xmas-market.png` | Christmas market night |
| `reward_wrap-gifts.png` | I wrap all the gifts |
| `reward_hot-choc.png` | Hot chocolate and a Christmas film |

Rewards you add in the admin page use an emoji for now. They have no art slot.

Total: 25 + 7 + 6 + 8 + 18 = **64 pictures**.

## Sounds to make

Format: `.m4a` (best on iPhone) or `.mp3`. Keep them short and quiet. Name = file name without the extension.

| File | When it plays | Length |
| --- | --- | --- |
| `ui_tap` | Tapping a normal button or filter | under 0.2 s |
| `tab_switch` | Switching tabs at the bottom | under 0.3 s |
| `answer_yes` | "Yes!" on a win question. Pitch rises with a streak of yeses, so keep it a clean single note | under 0.5 s |
| `answer_drain` | "Yes, I did" on a drain question. Gentle, never harsh | under 0.5 s |
| `answer_no` | "Not today" or "No" | under 0.4 s |
| `points_tick` | Repeats quickly while the day's total counts up. Very short and soft | under 0.1 s |
| `points_collect` | Pressing "Collect points" | 1 s |
| `streak_up` | After collecting 10 or more points | 1 to 2 s |
| `quest_progress` | Logging progress on a quest | under 0.6 s |
| `quest_claim` | Claiming a quest, and finishing the setup form | 1 to 2 s |
| `trophy_unlock` | A new trophy unlocks | 2 to 3 s |
| `chest_open` | Confirming a reward purchase (first sound) | 1 s |
| `reward_redeem` | Plays 0.45 s after `chest_open` (second sound) | 1 to 2 s |
| `denied` | Not enough points | under 0.4 s |
| `toast` | Marking a reward as enjoyed | under 0.5 s |

Not played yet, so you can leave them for later: `bonus_sparkle`, `gift_reveal`, and `music_main` (the looping background
music. The app can stop it when sound is switched off, but nothing starts it yet).

Total: **15 sounds** in use.

## Suggested order

1. The 25 `question_` pictures and the 15 sounds. These are what she sees and hears every day.
2. The 6 trophies and 7 quests.
3. The 7 category icons and the 18 rewards.

## Frames (your own pixel-art boxes and buttons)

Name the file `frame_<name>.png` and put it in `public/assets/img/`. The matching part of the app switches from the
plain CSS look to your frame. No code change needed. Any part without a file keeps the plain look.

How a frame works (a 9-slice): the picture is cut into 9 pieces by the **border** number. The 4 corners (border x border)
stay exactly as drawn. The 4 edges stretch along the side to fit the box. The middle is filled.

- Draw a square canvas of **(2 x border + 4)** pixels or bigger: 20x20 for a border of 8, 10x10 for a border of 3.
- Put all the detail in the **corners**. Rounded corners live in the border x border corner squares.
- Draw the **edges as plain lines** (for example a 2-pixel outline). They are stretched, so patterns would get distorted.
- Keep the middle a flat colour. Text and icons sit on top of it. Areas outside rounded corners should be transparent.
- The border is fixed per frame (table below). To change one, edit `FRAMES` in `src/frames.ts`.
- Text colours still come from the app theme. If your frames are light, tell me and I will set dark text.

| File | Where it is used | Border | Canvas (min) | Typical box on a phone (screen px) |
| --- | --- | --- | --- | --- |
| `frame_card.png` | Cards: setup, welcome, question, stat tiles | 8 | 20x20 | 354 wide, 80 to 300 tall |
| `frame_row.png` | List rows: rewards, quests, settings, trophies | 8 | 20x20 | 354 x 68 |
| `frame_button.png` | Main buttons: Collect points, Start | 8 | 20x20 | 354 x 50 |
| `frame_button_ghost.png` | Secondary buttons: Back, Redo | 8 | 20x20 | 354 x 50 |
| `frame_buy.png` | Small gold buttons: price, Confirm, Open | 3 | 10x10 | 70 x 36 |
| `frame_answer.png` | The "Not today" / "No" button | 8 | 20x20 | 172 x 54 |
| `frame_answer_yes.png` | The "Yes!" button | 8 | 20x20 | 172 x 54 |
| `frame_field.png` | Text boxes | 8 | 20x20 | 354 x 48 |
| `frame_chip.png` | Streak and points chips at the top | 3 | 10x10 | 60 x 30 |
| `frame_nav.png` | The bottom tab bar | 4 | 12x12 | 390 x 58 |
| `frame_toast.png` | The pop-up message | 8 | 20x20 | 358 x 45 |
| `frame_artbox.png` | Square behind the question picture | 3 | 10x10 | 96 x 96 |

Small parts (buy, chip, artbox) and the nav bar keep thin borders because they are too short for 8-pixel corners.
A frame border takes space from the box, so boxes grow a little taller than before.
Start with `frame_card.png` and `frame_button.png`.

## Backgrounds (repeating tiles)

| File | Where it is used |
| --- | --- |
| `bg_app.png` | Behind the cards, inside the app |
| `bg_page.png` | The page around the app on a computer. Phones barely show it. |

Any tile size works, for example 16x16 or 32x32. It repeats at the same whole-pixel scale as your other art
(one art pixel = 2 screen pixels). A plain one-colour tile is fine. Cards, buttons and the tab bar sit on top of it.
