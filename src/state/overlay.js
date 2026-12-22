// The battle's pause and result screen. The battle and the menu are bundled
// separately and both change this screen, so the state lives on one global
// object that every copy of this module shares. React in the menu draws it from
// this state; code that changes it calls overlayChanged().
const shared = (globalThis.chixiaOverlay ??= {
  state: {
    // Whether the screen is shown, its banner, title and statistics.
    open: false,
    label: '赤霞關・破城之戰',
    title: '暫停',
    detail: '',
    // A finished battle hides "continue" and highlights "fight again"; after a
    // victory before the last mission "next mission" is offered.
    end: false,
    next: false,
    quality: '畫質 1080p',
    // Merit earned: grade mark, merit line and rank line; null hides it.
    award: null,
    // The relic trial's outcome line; empty hides it.
    report: '',
    // Weapon chests won: { items, hero }; loot shows the appraisal dialog and
    // instant skips its animation.
    drops: null,
    loot: false,
    instant: false,
    // The lead horse's growth and the horses found; appraise shows the dialog.
    horses: null,
    appraise: false,
    // The officer whose relic was just unsealed; its dialog blocks the screen.
    relic: null,
    // Buttons that act on the battle, set when the battle mounts.
    actions: {},
  },
  listeners: new Set(),
  version: 0,
  flush: (draw) => draw(),
});

export const overlay = shared.state;
export function overlayChanged() {
  shared.version++;
  shared.flush(() => {
    for (const listener of shared.listeners) listener();
  });
}
export function subscribeOverlay(listener) {
  shared.listeners.add(listener);
  return () => shared.listeners.delete(listener);
}
export const overlayVersion = () => shared.version;
// The menu passes React's flushSync once its screens are mounted.
export function redrawOverlayWith(sync) {
  shared.flush = sync;
}
