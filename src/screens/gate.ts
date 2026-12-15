/** First screen: who is this? */
export function gate(): string {
  return `<div class="gate">
    <div class="big-emoji">✨</div>
    <h2>Micro Wins</h2>
    <p class="sub">Who is using the app?</p>
    <button class="btn" data-act="pick-lovisa">Lovisa</button>
    <button class="btn ghost" data-act="pick-birk">Birk</button>
    <button class="link center-link" data-act="pick-lovisa-login">I already made a sign-in</button>
  </div>`;
}

/** Sign in with email and password. */
export function loginForm(who: 'birk' | 'lovisa' = 'birk'): string {
  return `<div class="gate">
    <h2>${who === 'birk' ? 'Birk' : 'Lovisa'}</h2>
    <p class="sub">Sign in to open your account.</p>
    <form id="login-form" class="stackcol" autocomplete="on">
      <div><label class="l" for="login-email">Email</label>
        <input class="field" id="login-email" type="email" autocomplete="username" autocapitalize="none" spellcheck="false" required></div>
      <div><label class="l" for="login-pass">Password</label>
        <input class="field" id="login-pass" type="password" autocomplete="current-password" required></div>
      <p class="sub err" id="login-err" role="alert"></p>
      <button class="btn" id="login-btn" type="submit">Sign in</button>
    </form>
    <button class="link center-link" data-act="gate-back">Back</button>
  </div>`;
}
