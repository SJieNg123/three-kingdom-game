// Unit tests for stronghold garrisons and the retreat of a fallen officer's troops.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as G from '../../src/battle/garrison.js';

const fixed = (v) => () => v;
const names = () => ['甲', '乙', '丙', '丁'];

test('stronghold kinds follow the post code', () => {
  assert.equal(G.strongholdKind(0), 'city');
  assert.equal(G.strongholdKind(1), 'camp');
  assert.equal(G.strongholdKind(3), 'camp');
  assert.equal(G.strongholdKind(4), 'pass');
});

test('a pass needs only its own small garrison', () => {
  const g = G.planGarrison({ post: 4, size: 2 }, fixed(0), names());
  assert.equal(g.required, 40);
  assert.equal(g.officers.length, 0);
});

test('camps: base troops by size, a large camp has one generic officer', () => {
  assert.equal(G.planGarrison({ post: 1, size: 0 }, fixed(0), names()).required, 200);
  assert.equal(G.planGarrison({ post: 1, size: 1 }, fixed(0.9), names()).required, 300);
  const medium = G.planGarrison({ post: 2, size: 1 }, fixed(0.1), names());
  assert.deepEqual(
    medium.officers.map((o) => o.rank),
    ['npc'],
  );
  assert.equal(medium.required, 300 + 200);
  const large = G.planGarrison({ post: 3, size: 2 }, fixed(0.9), names());
  assert.equal(large.required, 400 + 200);
  assert.equal(large.officers[0].name, '甲');
});

test('cities: officers by size, generic officers come out before named ones', () => {
  const small = G.planGarrison({ size: 0, named: ['魏延', '韓瑩'] }, fixed(0), names());
  assert.deepEqual(
    small.officers.map((o) => o.name),
    ['魏延'],
  );
  assert.equal(small.required, 300 + 250);
  const large = G.planGarrison({ size: 2, named: ['魏延', '韓瑩'] }, fixed(0), names());
  assert.deepEqual(
    large.officers.map((o) => [o.rank, o.name]),
    [
      ['npc', '甲'],
      ['named', '魏延'],
      ['named', '韓瑩'],
    ],
  );
  assert.equal(large.required, 500 + 200 + 250 + 250);
});

test('the boss comes out last and brings 300 troops', () => {
  const hq = G.planGarrison({ size: 2, boss: '呂布' }, fixed(0), names());
  assert.deepEqual(
    hq.officers.map((o) => o.rank),
    ['npc', 'npc', 'boss'],
  );
  assert.equal(hq.officers.at(-1).name, '呂布');
  assert.equal(hq.required, 500 + 200 + 200 + 300);
});

test('morale bands', () => {
  assert.equal(G.moraleBand(80), 'high');
  assert.equal(G.moraleBand(60), 'high');
  assert.equal(G.moraleBand(59), 'normal');
  assert.equal(G.moraleBand(40), 'normal');
  assert.equal(G.moraleBand(39), 'low');
});

test('the share of troops that stay falls with morale', () => {
  for (const [spirit, [lo, hi]] of [
    [75, [0.6, 0.75]],
    [50, [0.35, 0.5]],
    [20, [0, 0.25]],
  ])
    for (const r of [0, 0.5, 0.999]) {
      const out = G.routOnDefeat(250, 1000, 1000, spirit, fixed(r));
      assert.ok(out.stay >= lo && out.stay <= hi, `${spirit} ${r}`);
      assert.equal(out.leaving + out.staying, 250);
    }
});

test('only the troops an officer still has can leave', () => {
  // Half the garrison is already gone, so half of the officer's 200 are left.
  const out = G.routOnDefeat(200, 500, 1000, 20, fixed(0));
  assert.equal(out.leaving + out.staying, 100);
  assert.equal(out.leaving, 100);
  assert.equal(G.routOnDefeat(200, 0, 1000, 20, fixed(0)).leaving, 0);
});
