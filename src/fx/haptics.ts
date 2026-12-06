import { S } from '../state';

/*
 * Vibration on iPhone is not guaranteed.
 *  - Android and some browsers: navigator.vibrate works.
 *  - iPhone Safari: navigator.vibrate does not exist. Recent iOS versions give a light tap when a
 *    hidden <input type="checkbox" switch> is toggled, so we use that as an experiment.
 * Test on a real iPhone. If it does nothing there, the feel relies on animation and sound.
 */
export type Pattern = 'light' | 'medium' | 'success' | 'long';

const PATTERNS: Record<Pattern, number[]> = {
  light: [10],
  medium: [25],
  success: [12, 60, 12, 60, 18],
  long: [20, 80, 20, 80, 20, 80, 40],
};

let label: HTMLLabelElement | null = null;
function iosTick() {
  if (!label) {
    label = document.createElement('label');
    label.setAttribute('aria-hidden', 'true');
    label.style.cssText = 'position:fixed;left:-100px;top:-100px;opacity:0;pointer-events:none';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.setAttribute('switch', '');
    label.appendChild(input);
    document.body.appendChild(label);
  }
  label.click();
}

export function haptic(p: Pattern) {
  if (!S.settings.haptics) return;
  try {
    if ('vibrate' in navigator) {
      navigator.vibrate(PATTERNS[p]);
      return;
    }
    // iPhone: one tick per beat in the pattern, spaced by the pattern's gaps.
    let t = 0;
    PATTERNS[p].forEach((ms, i) => {
      if (i % 2 === 0) setTimeout(iosTick, t);
      t += ms;
    });
  } catch {
    /* haptics are a bonus, never an error */
  }
}
