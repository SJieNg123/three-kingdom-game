// Menu state that more than one menu file changes. Modules cannot reassign an
// imported variable, so these values live on one shared object.
export const ui = {
  // Index of the officer picked on the selection screen.
  chosen: 0,
  // Whether the armory sorts weapons by quality instead of by order acquired.
  quality19: false,
  // The officer whose armory was last shown, or -1 after a save is imported.
  lastOfficer19: -1,
  // Counts officer picks, so the portrait slides in again on every pick.
  picks: 0,
  // The loading screen's message, and whether loading the battle failed.
  loading: '整軍待發',
  failed: false,
};

// React screens re-render when menu code calls changed() after it changes state
// that a screen shows. Screens read the state directly and subscribe through
// useMenu() in src/app/store.js. Once the screens are mounted, changed() redraws
// them before it returns, so code after it can use the updated page, for
// example to move focus.
const listeners = new Set();
let version = 0,
  flush = (draw) => draw();
export function changed() {
  version++;
  flush(() => {
    for (const listener of listeners) listener();
  });
}
// The screens pass React's flushSync here when they mount.
export function redrawWith(sync) {
  flush = sync;
}
export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const currentVersion = () => version;
