import { MAX_NAME_LENGTH, MAX_PLAYERS, MIN_PLAYERS, mutualPairs } from '/shared/games/eye-contact/logic.js';
import { el } from '../dom.js';
import { mountHelp } from '../help.js';
import { t } from '../i18n.js';

const byId = (id) => document.getElementById(id);
const setup = byId('setup');
const names = byId('names');
const error = byId('error');
const round = byId('round');
const turn = byId('turn');
const ready = byId('ready');
const choices = byId('choices');
const results = byId('results');
const pairs = byId('pairs');
let players = [];
let picks = [];

byId('nameHint').textContent = t(
  `${MIN_PLAYERS}–${MAX_PLAYERS} người · Tối đa ${MAX_NAME_LENGTH} ký tự mỗi tên.`,
  `${MIN_PLAYERS}–${MAX_PLAYERS} players · Up to ${MAX_NAME_LENGTH} characters per name.`,
);

function showTurn() {
  const player = picks.length;
  choices.hidden = true;
  choices.replaceChildren();
  ready.hidden = false;
  byId('progress').textContent = t(
    `Lượt ${player + 1}/${players.length}`, `Turn ${player + 1}/${players.length}`,
  );
  turn.textContent = t(`Chuyền máy cho ${players[player]}`, `Pass the device to ${players[player]}`);
  turn.focus();
}

function startRound() {
  picks = [];
  setup.hidden = true;
  results.hidden = true;
  round.hidden = false;
  showTurn();
}

function showResults() {
  const matches = mutualPairs(picks);
  round.hidden = true;
  choices.replaceChildren();
  pairs.replaceChildren(...matches.map(([a, b]) => el('li', { textContent: `${players[a]} ↔ ${players[b]}` })));
  pairs.hidden = matches.length === 0;
  byId('resultNote').textContent = matches.length
    ? t('Trong mỗi cặp, hai bạn lần lượt hỏi nhau một câu và trả lời thật lòng.',
      'In each pair, take turns asking each other a question and answering honestly.')
    : t('Vòng này không có cặp nào chọn nhau.', 'No two players picked each other this round.');
  results.hidden = false;
  byId('resultTitle').focus();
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
  startRound();
});

ready.addEventListener('click', () => {
  const player = picks.length;
  turn.textContent = t(`${players[player]}, bạn nhìn ai?`, `${players[player]}, who do you look at?`);
  for (const [target, name] of players.entries()) {
    if (target === player) continue;
    choices.append(el('button', {
      type: 'button',
      textContent: name,
      onclick: () => {
        picks.push(target);
        if (picks.length === players.length) showResults();
        else showTurn();
      },
    }));
  }
  ready.hidden = true;
  choices.hidden = false;
  turn.focus();
});

byId('again').addEventListener('click', startRound);
byId('edit').addEventListener('click', () => {
  results.hidden = true;
  setup.hidden = false;
  names.focus();
});

mountHelp({
  game: 'eye-contact',
  button: byId('help'),
  content: {
    vi: {
      goal: 'Khám phá ai trong nhóm vô tình chọn nhau.',
      play: [
        'Nhập tên cả nhóm, rồi chuyền thiết bị theo thứ tự hiện trên màn hình.',
        'Khi đến lượt, bí mật chọn một người khác. Khi cả nhóm chọn xong, game mới hiện kết quả.',
        'Nếu hai bạn chọn nhau, mỗi bạn hỏi người kia một câu và cả hai trả lời thật lòng.',
      ],
    },
    en: {
      goal: 'Find out who in your group happened to pick each other.',
      play: [
        'Enter the group’s names and pass the device in the order shown on screen.',
        'On your turn, secretly pick another player. Results appear once everyone has picked.',
        'If you pick each other, each person asks the other one question and answers honestly.',
      ],
    },
  },
});
