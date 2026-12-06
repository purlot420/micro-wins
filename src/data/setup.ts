import type { Part, Step } from '../types';

export const PART_INFO: Record<Part, { title: string; blurb: string }> = {
  her: { title: 'Your setup', blurb: 'Tell the app what you love. It helps Birk pick rewards you will enjoy. Skip anything.' },
  me: { title: 'For me', blurb: 'Answered by her on first launch. A short, friendly set. Skip anything.' },
  you: { title: 'Your side', blurb: 'Your rewards, your own habits and the gift details.' },
};

export const STEPS: Step[] = [
  // Part 1: About her (answered by the giver)
  { id: 'her_worlds', part: 'her', type: 'text', title: 'Which fantasy worlds, books or series does she love most?', hint: 'Up to three, separated by commas.', placeholder: 'Harry Potter, Lord of the Rings' },
  { id: 'her_games', part: 'her', type: 'text', title: 'Which games does she love?', hint: 'Separate with commas. You can add the achievements she is proudest of.', placeholder: 'Stardew Valley, Zelda' },
  { id: 'her_mascot', part: 'her', type: 'text', title: 'Is there a character that could be her mascot?', placeholder: 'A small dragon with a scarf' },
  { id: 'her_films', part: 'her', type: 'chips', title: 'What does she love for a cozy night in?', options: ['Fantasy', 'Cozy mystery', 'Romcom', 'Animation', 'Christmas films', 'Comedy', 'Documentaries'] },
  { id: 'her_music', part: 'her', type: 'text', title: 'Which songs or artists does she dance to?', hint: 'Separate with commas.', placeholder: 'Dua Lipa, ABBA' },
  { id: 'her_xmas', part: 'her', type: 'chips', title: 'What does she love about Christmas?', options: ['Picking the tree', 'Christmas markets', 'Baking', 'Lights and decorations', 'Christmas films', 'Gift wrapping', 'Hot chocolate'] },
  { id: 'her_colour', part: 'her', type: 'colour', title: 'Which colour does she love?' },
  { id: 'her_dreams', part: 'her', type: 'text', title: 'Which places or new things does she dream of trying?', hint: 'Separate with commas.', placeholder: 'Iceland, pottery class' },
  { id: 'her_move', part: 'her', type: 'chips', title: 'Which kinds of movement does she enjoy?', options: ['Dancing', 'Walking', 'Stretching', 'Active games', 'Cycling', 'Swimming', 'Yoga'] },
  { id: 'her_limits', part: 'her', type: 'chips', title: 'Is there anything that limits her movement?', hint: 'This keeps every goal achievable.', options: ['Joint pain', 'Low energy', 'Injury', 'Doctor advice', 'Mobility limits', 'None that I know of'] },
  { id: 'her_cook', part: 'her', type: 'text', title: 'Which meals does she enjoy cooking?', hint: 'Separate with commas.', placeholder: 'Pasta, pancakes' },
  { id: 'her_comfort', part: 'her', type: 'chips', title: 'Which foods or drinks does she use for comfort?', hint: 'This decides how gently the drain questions are worded.', options: ['Sweet snacks', 'Takeaway', 'Fizzy drinks', 'Crisps', 'Late-night snacks', 'Not sure'] },
  { id: 'her_unwind', part: 'her', type: 'chips', title: 'How does she unwind?', options: ['Baths', 'Reading', 'Music', 'Tea', 'Gaming', 'Stretching', 'Time outside'] },
  { id: 'her_rewards', part: 'her', type: 'chips', title: 'Which kinds of rewards make her light up?', options: ['Time together', 'Small gifts', 'Chores done for her', 'Surprises', 'Words and notes', 'Experiences'] },
  { id: 'her_surprise', part: 'her', type: 'pick', title: 'Does she prefer to choose a reward or be surprised?', options: ['Choose it herself', 'Be surprised', 'A bit of both'] },
  { id: 'her_words', part: 'her', type: 'text', title: 'Are there words that would feel judgy to her?', hint: 'The app will never use them.', placeholder: 'diet, cheat, fail' },
  { id: 'her_pressure', part: 'her', type: 'longtext', title: 'What would make her say “this feels like pressure”?', hint: 'These become early warning signs.' },

  // Part 2: For me (answered by her)
  { id: 'me_confirm', part: 'me', type: 'confirm', title: 'Here is what I think you love', hint: 'Fix anything that is off. You can change it again any time.' },
  { id: 'me_goals', part: 'me', type: 'chips', title: 'Which habits would you like to work on?', options: ['Move more', 'Cook more', 'Sleep better', 'Feel calmer', 'Drink more water', 'Read more', 'Try new things', 'Be outside more'] },
  { id: 'me_time', part: 'me', type: 'time', title: 'What time suits the evening check-in?' },
  { id: 'me_drain', part: 'me', type: 'toggles', title: 'Which of these do you want as questions?', hint: 'They only trim a few points from one day. Switch off any you do not want.', options: ['Fast food', 'Sugary drinks', 'Late snacks'] },
  { id: 'me_surprise', part: 'me', type: 'pick', title: 'Do you want to choose your rewards or be surprised?', options: ['Choose it myself', 'Be surprised', 'A bit of both'] },
  { id: 'me_privacy', part: 'me', type: 'pick', title: 'What can your partner see?', options: ['Everything', 'Only my points', 'Only my quests'] },
  { id: 'me_mood', part: 'me', type: 'yesno', title: 'Should the mood check stay private to you?' },
  { id: 'me_name', part: 'me', type: 'text', title: 'What should the app call you?', placeholder: 'Your name or nickname' },
  { id: 'me_wish', part: 'me', type: 'longtext', title: 'Is there anything you would love as a reward?' },

  // Part 3: Your side (the giver)
  { id: 'you_rewards', part: 'you', type: 'list', title: 'Which rewards will you gladly give?', hint: 'Add a name and a point cost. They go straight into the shop.' },
  { id: 'you_time', part: 'you', type: 'number', title: 'How many hours a month can you give to rewards?' },
  { id: 'you_money', part: 'you', type: 'number', title: 'How much money can you give to big rewards each month?' },
  { id: 'you_goals', part: 'you', type: 'chips', title: 'Which habits do you want for yourself?', options: ['Move more', 'Cook more', 'Sleep better', 'Feel calmer', 'Drink more water', 'Read more', 'Try new things', 'Be outside more'] },
  { id: 'you_letter', part: 'you', type: 'longtext', title: 'Write your letter or note to her', hint: 'She will see it when she opens the gift.' },
  { id: 'you_secret', part: 'you', type: 'text', title: 'What is the secret first reward from you?', placeholder: 'A surprise she will find on day one' },
  { id: 'you_date', part: 'you', type: 'date', title: 'When is the reveal?' },
];

/** The same questions, worded for Lovisa to answer herself. */
const ASK: Record<string, { title: string; hint?: string }> = {
  her_worlds: { title: 'Which fantasy worlds, books or series do you love most?', hint: 'Up to three, separated by commas.' },
  her_games: { title: 'Which games do you love?', hint: 'Separate with commas.' },
  her_mascot: { title: 'Is there a character that could be your mascot?' },
  her_films: { title: 'What do you love for a cozy night in?' },
  her_music: { title: 'Which songs or artists do you dance to?', hint: 'Separate with commas.' },
  her_xmas: { title: 'What do you love about Christmas?' },
  her_colour: { title: 'Which colour do you love?' },
  her_dreams: { title: 'Which places or new things do you dream of trying?', hint: 'Separate with commas.' },
  her_move: { title: 'Which kinds of movement do you enjoy?' },
  her_limits: { title: 'Is there anything that limits your movement?', hint: 'This keeps every goal achievable.' },
  her_cook: { title: 'Which meals do you enjoy cooking?', hint: 'Separate with commas.' },
  her_comfort: { title: 'Which foods or drinks do you use for comfort?', hint: 'This decides how gently the drain questions are worded.' },
  her_unwind: { title: 'How do you unwind?' },
  her_rewards: { title: 'Which kinds of rewards make you light up?' },
  her_surprise: { title: 'Do you prefer to choose a reward or be surprised?' },
  her_words: { title: 'Are there words that would feel judgy to you?', hint: 'The app will never use them.' },
  her_pressure: { title: 'What would make you say “this feels like pressure”?', hint: 'The app will steer away from these.' },
};
/** From "For me", only the questions that make sense now that Birk sees the answers. */
const ME_KEEP = ['me_goals', 'me_time', 'me_drain', 'me_name', 'me_wish'];

/** Lovisa answers one combined setup. The other parts are no longer asked in the app. */
export const stepsFor = (part: Part): Step[] =>
  part === 'her'
    ? [
        ...STEPS.filter((s) => s.part === 'her').map((s) => ({ ...s, ...ASK[s.id] })),
        ...ME_KEEP.map((id) => STEPS.find((s) => s.id === id)!),
      ]
    : [];
