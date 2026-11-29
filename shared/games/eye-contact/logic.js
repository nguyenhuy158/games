export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 20;
export const MAX_NAME_LENGTH = 24;

export function mutualPairs(choices) {
  const pairs = [];
  choices.forEach((target, player) => {
    if (target > player && choices[target] === player) pairs.push([player, target]);
  });
  return pairs;
}
