export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;
export const RESERVED_PLAYERS = 2;
export const COUNT_MS = 20_000;
export const COLLISION_MS = 350;
export const GRAB_MS = 5_000;

export function countLimit(players, requested) {
  return Math.min(requested ?? players, players - RESERVED_PLAYERS);
}

export function contestants(seats, counted, calls, number, limit) {
  if (calls.length > 1) return calls;
  if (number === limit) return seats.filter((id) => !counted.includes(id) && !calls.includes(id));
  return [];
}
