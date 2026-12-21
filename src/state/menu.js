// Menu state that more than one menu file changes. Modules cannot reassign an
// imported variable, so these values live on one shared object.
export const ui = {
  // Index of the officer picked on the selection screen.
  chosen: 0,
  // Whether the armory sorts weapons by quality instead of by order acquired.
  quality19: false,
  // The officer whose armory was last shown, or -1 after a save is imported.
  lastOfficer19: -1,
};
