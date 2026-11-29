import {
  COLLISION_MS, COUNT_MS, GRAB_MS, MAX_PLAYERS, MIN_PLAYERS, RESERVED_PLAYERS,
  contestants, countLimit,
} from '../../../../shared/games/lifeline/logic.js';

const MIN_SIGNAL_MS = 900;
const SIGNAL_RANGE_MS = 1500;
const TITLE = ['Vật cứu mạng', 'Lifeline'];

function phase(ctx, name, duration) {
  Object.assign(ctx.g, { phase: name, deadline: ctx.now() + duration });
  ctx.wakeAt(ctx.g.deadline);
}

function finish(ctx, winner = null, expired = false) {
  const g = ctx.g;
  g.winner = winner;
  g.penalties = expired ? [] : g.contenders.filter((id) => id !== winner);
  g.phase = expired ? 'expired' : 'result';
  ctx.end({
    title: TITLE,
    ranks: [...(winner ? [winner] : []), ...g.penalties].map((id) => ({
      id, name: g.names[id], score: Number(id === winner), won: id === winner,
    })),
  });
  return true;
}

export default {
  slug: 'lifeline', page: '/lifeline/', max: MAX_PLAYERS, replay: false,
  cfg: { limit: null },
  config(cfg, { limit }) {
    return limit === null || (Number.isInteger(limit) && limit >= 1 && limit <= MAX_PLAYERS - RESERVED_PLAYERS)
      ? { ...cfg, limit } : null;
  },
  start(ctx) {
    const seats = ctx.seats;
    Object.assign(ctx.g, {
      names: Object.fromEntries(seats.map((id) => [id, ctx.name(id)])),
      limit: countLimit(seats.length, ctx.cfg.limit),
      number: 1, counted: [], calls: [], contenders: [], penalties: [],
    });
    if (seats.length < MIN_PLAYERS) return finish(ctx, null, true);
    phase(ctx, 'count', COUNT_MS);
  },
  msg(ctx, { id }, m) {
    const g = ctx.g;
    if (!ctx.seats.includes(id) || ctx.now() >= g.deadline) return false;
    if (m.action === 'grab' && g.phase === 'grab' && g.contenders.includes(id)) return finish(ctx, id);
    if (m.action !== 'count' || m.number !== g.number || !['count', 'check'].includes(g.phase)
      || g.counted.includes(id) || g.calls.includes(id)) return false;

    g.calls.push(id);
    if (g.phase === 'count') phase(ctx, 'check', COLLISION_MS);
    return true;
  },
  tick(ctx) {
    const g = ctx.g;
    if (ctx.now() < g.deadline) return false;
    switch (g.phase) {
      case 'count':
        return finish(ctx, null, true);
      case 'check': {
        const ids = contestants(ctx.seats, g.counted, g.calls, g.number, g.limit);
        if (ids.length) {
          if (g.calls.length === 1) g.counted.push(g.calls[0]);
          g.contenders = ids;
          g.reason = g.calls.length > 1 ? 'collision' : 'limit';
          phase(ctx, 'ready', MIN_SIGNAL_MS + Math.floor(ctx.rand() * SIGNAL_RANGE_MS));
        } else {
          g.counted.push(...g.calls);
          g.calls = [];
          g.number++;
          phase(ctx, 'count', COUNT_MS);
        }
        return true;
      }
      case 'ready':
        phase(ctx, 'grab', GRAB_MS);
        return true;
      case 'grab':
        return finish(ctx);
      default:
        return false;
    }
  },
  view({ g }, id) {
    // Giữ kín thời điểm bật tín hiệu và lượt hô đang chờ chốt.
    const { deadline, calls, ...visible } = g;
    return { ...visible, called: calls?.includes(id), deadline: g.phase === 'ready' ? undefined : deadline };
  },
};
