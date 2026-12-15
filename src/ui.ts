import type { Part } from './types';

export type Tab = 'tonight' | 'quests' | 'guide' | 'together' | 'rewards' | 'trophies' | 'us';

export interface Wizard {
  part: Part;
  i: number;
  returnTo?: { part: Part; i: number };
}

/** Which screen she is on, and small bits of screen-only state. Not saved. */
export const ui: {
  tab: Tab;
  buying: string | null;
  rfilter: string;
  gfilter: 'win' | 'drain';
  wiz: Wizard | null;
  celebration: { total: number; trophies: string[] } | null;
  showBackup: boolean;
  backupMsg: string;
  acct: boolean;
  acctMsg: string;
} = {
  tab: 'tonight',
  buying: null,
  rfilter: 'all',
  gfilter: 'win',
  wiz: null,
  celebration: null,
  showBackup: false,
  backupMsg: '',
  acct: false,
  acctMsg: '',
};

export const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
export const fmt = (n: number) => n.toLocaleString('en-US');
export const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '0');
