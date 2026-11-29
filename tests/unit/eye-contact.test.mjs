import assert from 'node:assert/strict';
import { mutualPairs } from '../../shared/games/eye-contact/logic.js';

assert.deepEqual(mutualPairs([1, 2, 0]), []);
assert.deepEqual(mutualPairs([1, 0, 1]), [[0, 1]]);
assert.deepEqual(mutualPairs([2, 3, 0, 1]), [[0, 2], [1, 3]]);
assert.deepEqual(mutualPairs([0, 1, 2]), []);
