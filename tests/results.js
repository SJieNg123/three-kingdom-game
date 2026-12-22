// Hooks for the battle results walk in tests/results.mjs. The walk drives the
// result screen with clicks; these set up what a battle would have produced.
import { game } from '../src/state/game.js';
import { art16, finish, playerId, restart, ride21, spirit17, tour18 } from '../src/battle/index.js';

window.results = {
  // A won battle on the officer's relic trial, with every task done: chests for
  // the first duel, all three orders and the victory, a saddle, and the relic.
  victory() {
    const t = tour18.challenge;
    game.level = window.secret201.stage(playerId());
    game.difficulty = 2;
    Object.assign(t, { match: true, has: false, demon: true, champion: true, gateLost: false });
    Object.assign(game, { victory: true, kills: 260, wins12: 2, record: 130, aidKills: 31 });
    game.ops14.result = [1, 1, 1];
    Object.assign(ride21, { distance: 180, kos: 45, saddle: true });
    art16.parries = 6;
    spirit17.breaks = 12;
    tour18.time = 312;
    finish();
  },
  // A lost battle on the first mission at normal difficulty.
  defeat() {
    game.level = 0;
    game.difficulty = 1;
    restart();
    game.victory = false;
    game.kills = 40;
    tour18.time = 95;
    finish();
  },
};
