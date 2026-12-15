export type Kind = 'win' | 'drain';

/** The two people who use the app. */
export type Role = 'lovisa' | 'birk';

export interface Question {
  id: string;
  emoji: string;
  cat: string;
  text: string;
  points: number;
  kind: Kind;
  /** Only shown to this person. Without it, both people get the question. */
  only?: Role;
  /** Asked every evening. The others rotate. */
  core?: boolean;
}

export interface Quest {
  id: string;
  tag: 'weekly' | 'seasonal' | 'coop';
  emoji: string;
  name: string;
  desc: string;
  goal: number;
  reward: number;
  /** Question id that fills this quest automatically. Without it, the quest is logged by hand. */
  question?: string;
  /** Only shown to this person. */
  only?: Role;
}

export type RewardGroup = 'me' | 'us' | 'big' | 'xmas';

export interface Reward {
  id: string;
  emoji: string;
  name: string;
  desc: string;
  cost: number;
  group: RewardGroup;
  /** Made by the app from the owner's own answers (the partner can hide it). */
  auto?: boolean;
}

export interface Trophy {
  id: string;
  at: number;
  emoji: string;
  name: string;
  desc: string;
}

export type Part = 'her' | 'me' | 'you';

export type StepType =
  | 'text'
  | 'longtext'
  | 'chips'
  | 'pick'
  | 'colour'
  | 'time'
  | 'toggles'
  | 'number'
  | 'date'
  | 'list'
  | 'yesno'
  | 'confirm';

export interface Step {
  id: string;
  part: Part;
  type: StepType;
  title: string;
  hint?: string;
  options?: string[];
  placeholder?: string;
}

/** Answers are stored by step id. The shape depends on the step type. */
export type Answers = Record<string, any>;

export interface RewardIdea {
  id: string;
  emoji: string;
  name: string;
  desc: string;
  cost: number;
  group: RewardGroup;
}
