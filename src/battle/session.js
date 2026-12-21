// Keys held down, on-screen messages and starting values of battle state.
const keys = new Set();
game.autoClock = 0;
game.roundEnd = 0;
game.airborne = 0;
game.gate = false;
game.broken = false;
game.doorTime = 0;
function msg(t, d = 1) {
  $('message').textContent = t;
  game.notify = d;
}
