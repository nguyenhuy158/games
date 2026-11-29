import assert from 'node:assert/strict';
import game from '../../backend/src/application/games/lifeline.js';
import { COLLISION_MS, COUNT_MS, GRAB_MS, countLimit, contestants } from '../../shared/games/lifeline/logic.js';

const seats = ['a', 'b', 'c', 'd'];
assert.equal(countLimit(9, null), 7);
assert.equal(countLimit(4, 7), 2);
assert.equal(countLimit(9, 4), 4);
assert.deepEqual(contestants(seats, [], ['a'], 1, 2), []);
assert.deepEqual(contestants(seats, ['a'], ['b'], 2, 2), ['c', 'd']);
assert.deepEqual(contestants(seats, [], ['a', 'b'], 1, 2), ['a', 'b']);

function setup(cfg = game.cfg, players = seats) {
  let now = 1000;
  let alarm;
  let result;
  const ctx = {
    g: {}, cfg, seats: players, name: (id) => id, now: () => now, rand: () => 0,
    wakeAt: (deadline) => { alarm = deadline; }, end: (value) => { result = value; },
  };
  game.start(ctx);
  return {
    ctx, get result() { return result; },
    send: (id, action, number) => game.msg(ctx, { id }, { action, number }),
    advance(ms) { now += ms; return game.tick(ctx); },
    alarm() { now = alarm; return game.tick(ctx); },
  };
}

assert.equal(game.config({}, { limit: 1.5 }), null);
assert.deepEqual(game.config({}, { limit: 1 }), { limit: 1 });
assert.deepEqual(setup(game.cfg, ['a', 'b']).result.ranks, []);

const clean = setup();
assert.equal(clean.send('watcher', 'count', 1), false);
assert.equal(clean.send('a', 'count', 1), true);
assert.equal(clean.send('a', 'count', 1), false);
assert.equal(clean.advance(COLLISION_MS - 1), false);
assert.equal(clean.alarm(), true);
assert.equal(clean.send('b', 'count', 1), false);
assert.equal(clean.send('a', 'count', 2), false);
assert.equal(clean.send('b', 'count', 2), true);
clean.alarm();
assert.deepEqual(clean.ctx.g.contenders, ['c', 'd']);
assert.equal(clean.send('d', 'grab'), false);
assert.equal(game.view(clean.ctx, 'd').deadline, undefined);
clean.alarm();
assert.equal(clean.send('b', 'grab'), false);
assert.equal(clean.send('d', 'grab'), true);
assert.equal(clean.send('c', 'grab'), false);
assert.deepEqual(clean.ctx.g.penalties, ['c']);
assert.deepEqual(clean.result.ranks.map(({ id, won }) => [id, won]), [['d', true], ['c', false]]);

const clash = setup({ limit: 1 });
assert.equal(clash.send('a', 'count', 1), true);
assert.equal(game.view(clash.ctx, 'b').called, false);
assert.equal(game.view(clash.ctx, 'a').called, true);
assert.equal(clash.send('b', 'count', 1), true);
clash.alarm();
assert.deepEqual(clash.ctx.g.contenders, ['a', 'b']);
assert.equal(clash.ctx.g.reason, 'collision');
clash.alarm();
assert.equal(clash.advance(GRAB_MS), true);
assert.deepEqual(clash.ctx.g.penalties, ['a', 'b']);

const idle = setup();
assert.equal(idle.advance(COUNT_MS), true);
assert.equal(idle.ctx.g.phase, 'expired');
assert.deepEqual(idle.result.ranks, []);
console.log('lifeline ok');
