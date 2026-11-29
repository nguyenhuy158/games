import { MAX_NAME_LENGTH, MAX_PLAYERS, MIN_PLAYERS, pass, startRound } from '/shared/games/hot-potato/logic.js';
import { el } from '../dom.js';
import { mountHelp } from '../help.js';
import { t } from '../i18n.js';
import { isSoundOn } from '../sound.js';

const byId = (id) => document.getElementById(id);
const setup = byId('setup');
const names = byId('names');
const error = byId('error');
const game = byId('game');
const status = byId('status');
const playerList = byId('players');
const result = byId('result');
const resultTitle = byId('resultTitle');
const resultPlayer = byId('resultPlayer');
const ALARM_FREQUENCIES = [660, 880, 660];
const ALARM_NOTE_SECONDS = 0.17;
const ALARM_NOTE_SPACING_SECONDS = 0.24;
const ALARM_VOLUME = 0.18;
let audio;
let players = [];
let buttons = [];
let round;

byId('nameHint').textContent = t(
  `${MIN_PLAYERS}–${MAX_PLAYERS} người · Tối đa ${MAX_NAME_LENGTH} ký tự mỗi tên.`,
  `${MIN_PLAYERS}–${MAX_PLAYERS} players · Up to ${MAX_NAME_LENGTH} characters per name.`,
);

function showHolder() {
  const name = players[round.holder];
  status.textContent = t(`${name} đang giữ đạo cụ`, `${name} has the prop`);
  for (const [index, button] of buttons.entries()) {
    button.setAttribute('aria-disabled', String(round.holder === index));
  }
}

function prepareAlarm() {
  if (!globalThis.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume().catch(() => {});
}

function playAlarm() {
  if (!isSoundOn() || audio?.state !== 'running') return;
  const now = audio.currentTime;
  for (const [index, frequency] of ALARM_FREQUENCIES.entries()) {
    const start = now + index * ALARM_NOTE_SPACING_SECONDS;
    const stop = start + ALARM_NOTE_SECONDS;
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0, start);
    volume.gain.linearRampToValueAtTime(ALARM_VOLUME, start + 0.015);
    volume.gain.linearRampToValueAtTime(0, stop);
    tone.connect(volume);
    volume.connect(audio.destination);
    tone.addEventListener('ended', () => volume.disconnect(), { once: true });
    tone.start(start);
    tone.stop(stop);
  }
}

function finishRound() {
  const name = players[round.holder];
  resultPlayer.textContent = t(`${name} nhận thử thách.`, `${name} gets the challenge.`);
  game.hidden = true;
  result.hidden = false;
  if (!document.querySelector('dialog[open]')) resultTitle.focus();
  playAlarm();
}

function playRound() {
  prepareAlarm();
  const now = performance.now();
  round = startRound(players.length, now);
  setup.hidden = true;
  result.hidden = true;
  game.hidden = false;
  showHolder();
  status.focus();
  setTimeout(finishRound, round.endsAt - now);
}

setup.addEventListener('submit', (event) => {
  event.preventDefault();
  const roster = names.value.split('\n').map((name) => name.trim()).filter(Boolean);
  const distinct = new Set(roster.map((name) => name.normalize().toLocaleLowerCase()));
  if (roster.length < MIN_PLAYERS || roster.length > MAX_PLAYERS ||
    roster.some((name) => name.length > MAX_NAME_LENGTH) || distinct.size !== roster.length) {
    error.hidden = false;
    error.textContent = t(
      `Nhập ${MIN_PLAYERS}–${MAX_PLAYERS} tên khác nhau, mỗi tên tối đa ${MAX_NAME_LENGTH} ký tự.`,
      `Enter ${MIN_PLAYERS}–${MAX_PLAYERS} different names of up to ${MAX_NAME_LENGTH} characters each.`,
    );
    names.focus();
    return;
  }
  error.hidden = true;
  players = roster;
  buttons = players.map((name, target) => el('button', {
    type: 'button',
    textContent: name,
    onclick: () => {
      const next = pass(round, target, players.length, performance.now());
      if (next === round) return;
      round = next;
      showHolder();
    },
  }));
  playerList.replaceChildren(...buttons);
  playRound();
});

byId('again').addEventListener('click', playRound);
byId('edit').addEventListener('click', () => {
  result.hidden = true;
  setup.hidden = false;
  names.focus();
});

mountHelp({
  game: 'hot-potato',
  button: byId('help'),
  content: {
    vi: {
      goal: 'Chuyền đạo cụ đi trước khi hết giờ.',
      play: [
        'Cả nhóm ngồi thành vòng tròn và nhập tên trên một màn hình chung. Có thể dùng một quả bóng mềm làm đạo cụ.',
        'Game chọn ngẫu nhiên người giữ đầu tiên và giấu thời gian đếm ngược từ 10 đến 60 giây.',
        'Mỗi lần chuyền, chạm tên người nhận. Khi có tín hiệu hết giờ, người đang giữ nhận một thử thách vui do cả nhóm chọn.',
      ],
    },
    en: {
      goal: 'Pass the prop before time runs out.',
      play: [
        'Sit in a circle and enter everyone’s name on a shared screen. A soft ball makes a good prop.',
        'The game picks the first holder at random and starts a hidden countdown of 10 to 60 seconds.',
        'Each time the prop is passed, tap the recipient’s name. When time is up, the holder gets a fun challenge chosen by the group.',
      ],
    },
  },
});
