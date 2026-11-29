import { MAX_PLAYERS, MIN_PLAYERS, RESERVED_PLAYERS } from '../../../shared/games/lifeline/logic.js';
import { $, el, store } from '../dom.js';
import { mountHelp } from '../help.js';
import { hydrateIcons } from '../icons.js';
import { t, tx } from '../i18n.js';
import { invite } from '../invite.js';
import { addReroll, deviceName, loadDeviceId } from '../names.js';
import { playerAvatar } from '../player-avatar.js';
import { publicSwitch } from '../public-switch.js';
import { newRoomCode, roomClient } from '../room-client.js';
import { notifications, TOAST_TONE } from '../ui/notifications.js';

hydrateIcons();
const id = loadDeviceId();
const name = $('#name');
const action = $('#action');
const limit = $('#limit');
const display = $('#display');
const logo = display.firstElementChild;
const validCode = /^[A-Z0-9]{4}$/;
let code;
let room;

name.value = deviceName();
addReroll(name);
const playerName = () => name.value.trim() || t('Người chơi', 'Player');

const net = roomClient({
  path: () => `/api/nk/lifeline/room/${code}`,
  query: () => ({ id, name: playerName() }),
  conn: $('#conn'),
  onLeave: leave,
  onMsg(message) {
    if (message.t === 'error') return leave(message.msg);
    if (message.t !== 'state') return;
    room = message;
    render();
  },
});

const pub = publicSwitch(net.send);
$('.room-tools').append(pub.el);

function enter(c) {
  code = c;
  store.set('pk.name', playerName());
  history.replaceState(null, '', `?r=${code}`);
  $('#roomCode').textContent = code;
  $('#home').hidden = true;
  $('#room').hidden = false;
  render();
  net.open();
}

function leave(message) {
  net.close();
  room = null;
  code = null;
  history.replaceState(null, '', location.pathname);
  $('#room').hidden = true;
  $('#home').hidden = false;
  if (message) notifications.show(TOAST_TONE.INFO, tx(message));
}

$('#create').onclick = () => enter(newRoomCode());
$('#join').onsubmit = (event) => {
  event.preventDefault();
  const c = $('#code').value.trim().toUpperCase();
  if (validCode.test(c)) enter(c);
  else notifications.show(TOAST_TONE.WARNING, t('Mã phòng gồm 4 ký tự', 'Room codes have 4 characters'));
};
$('#leave').onclick = () => leave();
$('#invite').onclick = () => invite(`${location.origin}/lifeline/?r=${code}`, code);
limit.onchange = () => {
  const requested = limit.value === '' ? null : Number(limit.value);
  net.send({ t: 'config', limit: requested });
};
action.onclick = () => {
  const view = room?.view;
  if (room?.status !== 'playing') net.send({ t: 'start' });
  else if (view.phase === 'grab') net.send({ t: 'g', action: 'grab' });
  else net.send({ t: 'g', action: 'count', number: view.number });
};

function render() {
  const players = room?.players ?? [];
  const view = room?.view;
  const playing = room?.status === 'playing';
  const host = room?.host === id;
  const cap = Math.min(MAX_PLAYERS, players.length) - RESERVED_PLAYERS;
  const eligible = view?.contenders?.includes(id);
  const counting = playing && ['count', 'check'].includes(view.phase);
  const canGrab = playing && view.phase === 'grab' && eligible;

  pub.update(room, host);
  action.hidden = playing ? !(canGrab || counting) : !host;
  action.disabled = playing
    ? counting && (!room.seats.includes(id) || view.counted.includes(id) || view.called)
    : players.length < MIN_PLAYERS;
  action.classList.toggle('grab', Boolean(canGrab));
  action.textContent = canGrab ? t('Giành vật cứu mạng!', 'Grab the lifeline!')
    : counting ? t(`Hô số ${view.number}`, `Call ${view.number}`)
    : room?.status === 'ended' ? t('Chơi lại', 'Play again') : t('Bắt đầu', 'Start');

  const status = $('#status');
  if (counting) {
    status.textContent = t(`Đếm đến ${view.limit} · mỗi người hô một lần`, `Count to ${view.limit} · one call per player`);
  } else if (playing) {
    const reason = view.reason === 'collision' ? t('Hô trùng!', 'Same number!') : t('Đã đếm đến giới hạn!', 'Count complete!');
    const signal = view.phase === 'ready' ? t('Chờ tín hiệu…', 'Wait for the signal…') : t('Giành vật cứu mạng!', 'Grab the lifeline!');
    status.textContent = `${reason} ${eligible ? signal : t('Đang xem lượt tranh vật.', 'Watching the race.')}`;
  } else if (room?.status === 'ended') {
    status.textContent = view.phase === 'expired' ? t('Ván đã hết hạn.', 'The round expired.')
      : view.winner ? t(`${view.names[view.winner]} đã giành được vật!`, `${view.names[view.winner]} grabbed the lifeline!`)
      : t('Hết giờ giành vật.', 'Time to grab the lifeline ran out.');
  } else {
    status.textContent = !room ? t('Đang kết nối…', 'Connecting…')
      : players.length < MIN_PLAYERS ? t('Cần ít nhất 3 người để bắt đầu.', 'At least 3 players are needed.')
      : t('Sẵn sàng đếm số.', 'Ready to count.');
  }
  display.replaceChildren(counting ? String(view.number) : logo);

  const result = $('#result');
  const penalties = view?.penalties ?? [];
  result.hidden = !penalties.length;
  const names = penalties.map((p) => view.names[p]).join(', ');
  result.textContent = t(`Chịu phạt · ${names}`, `Penalty · ${names}`);

  const listed = playing
    ? [...room.seats.map((seat) => ({ id: seat, name: view.names[seat] })), ...players.filter((p) => !room.seats.includes(p.id))]
    : players;
  $('#players').replaceChildren(...listed.map((p) => {
    const mark = view?.winner === p.id ? ['winner', t('an toàn', 'safe')]
      : penalties.includes(p.id) ? ['penalty', t('chịu phạt', 'penalty')]
      : playing && view.contenders.includes(p.id) ? ['contender', t('tranh vật', 'in the race')]
      : playing && view.counted.includes(p.id) ? ['', t('đã hô', 'called')]
      : playing && !room.seats.includes(p.id) ? ['', t('đang xem', 'watching')] : ['', ''];
    const who = p.id === id ? t(' (bạn)', ' (you)') : '';
    return el('li', { className: mark[0] }, playerAvatar(p), `${p.name}${who}${mark[1] ? ` · ${mark[1]}` : ''}`);
  }));

  $('#settings').hidden = playing || !host || cap < 1;
  if (!$('#settings').hidden) {
    if (limit.options.length !== cap + 1) {
      limit.replaceChildren(el('option', { value: '', textContent: t('Tự động', 'Auto') }),
        ...Array.from({ length: cap }, (_, i) => el('option', { value: String(i + 1), textContent: String(i + 1) })));
    }
    limit.value = room.cfg.limit === null ? '' : String(Math.min(room.cfg.limit, cap));
  }
}

mountHelp({
  game: 'lifeline', button: '#help',
  content: {
    vi: {
      goal: 'Giành vật cứu mạng để thoát phạt nếu bạn phải tranh vật.',
      play: [
        'Mỗi người có thể bấm hô một số trong ván. Số đếm tăng dần từ 1, không có lượt cố định.',
        'Nếu nhiều người bấm hô cùng một số trong khoảng 350 ms, họ phải tranh vật với nhau.',
        'Nếu đến giới hạn mà không hô trùng, tất cả những người chưa hô phải tranh vật. Chủ phòng có thể chọn giới hạn trước ván.',
        'Chờ nút Giành vật cứu mạng xuất hiện rồi bấm trước. Những người tranh vật còn lại sẽ chịu phạt.',
      ],
    },
    en: {
      goal: 'Grab the lifeline to avoid the penalty if you enter the race.',
      play: [
        'Each player can call one number per round. The count starts at 1 and goes up, with no fixed turns.',
        'If multiple players call the same number within 350 ms, they race for the lifeline.',
        'If the count reaches the limit without a clash, everyone who has not called enters the race. The host can set the limit before a round.',
        'Wait for the grab button to appear and press it first. The other racers get the penalty.',
      ],
    },
  },
});

const initial = new URLSearchParams(location.search).get('r')?.toUpperCase();
if (validCode.test(initial ?? '')) enter(initial);
