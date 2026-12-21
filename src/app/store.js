// Connects React screens to the menu state in src/state/menu.js.
import { useSyncExternalStore } from 'react';
import { currentVersion, subscribe } from '../state/menu.js';

// Re-renders the calling screen whenever the menu reports a change.
export function useMenu() {
  return useSyncExternalStore(subscribe, currentVersion);
}
