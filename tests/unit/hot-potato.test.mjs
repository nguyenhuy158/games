import assert from 'node:assert/strict';
import { pass, startRound } from '../../shared/games/hot-potato/logic.js';

const round = startRound(4, 100, () => 0);
assert.deepEqual(round, { holder: 0, endsAt: 10_100 });
assert.deepEqual(startRound(4, 100, () => 0.999), { holder: 3, endsAt: 60_100 });
assert.deepEqual(pass(round, 3, 4, 10_099), { holder: 3, endsAt: round.endsAt });
assert.equal(pass(round, 3, 4, 10_100), round);
assert.equal(pass(round, 0, 4, 200), round);
assert.equal(pass(round, 4, 4, 200), round);
assert.equal(pass(round, 1.5, 4, 200), round);
