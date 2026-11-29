export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 20;
export const MAX_NAME_LENGTH = 24;
export const MIN_ROUND_SECONDS = 10;
export const MAX_ROUND_SECONDS = 60;

export function startRound(playerCount, now, random = Math.random) {
  const duration = MIN_ROUND_SECONDS + Math.floor(random() * (MAX_ROUND_SECONDS - MIN_ROUND_SECONDS + 1));
  return { holder: Math.floor(random() * playerCount), endsAt: now + duration * 1000 };
}

export function pass(round, target, playerCount, now) {
  if (now >= round.endsAt || !Number.isInteger(target) || target < 0 ||
    target >= playerCount || target === round.holder) return round;
  return { ...round, holder: target };
}
