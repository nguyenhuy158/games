// Network-first: có mạng thì luôn lấy bản mới (deploy lên là thấy ngay),
// mất mạng thì trả bản đã cache để app vẫn mở được. /api/* không cache.
const CACHE = 'games-v79';
const CORE = [
  '/lifeline/', '/lifeline/index.html', '/lifeline/game.js', '/lifeline/style.css', '/shared/games/lifeline/logic.js', '/logos/lifeline.svg',
  '/card-icons-v2/lifeline.webp', '/covers-v2/lifeline.webp',
  '/hot-potato/', '/hot-potato/index.html', '/hot-potato/game.js', '/hot-potato/style.css', '/shared/games/hot-potato/logic.js', '/card-icons-v2/hot-potato.webp',
  '/eye-contact/', '/eye-contact/index.html', '/eye-contact/game.js', '/eye-contact/style.css', '/shared/games/eye-contact/logic.js', '/card-icons-v2/eye-contact.webp',
  '/ui-kit.css', '/ui/feedback.css', '/ui/feedback.mjs', '/ui/notifications.js', '/ui/listbox.mjs', '/sidebar.js', '/logos/hub-192.png', '/theme.js', '/sound.js', '/account.js',
  '/', '/index.html', '/player-avatar.js', '/me.js', '/history.js', '/icons.js', '/panel.js', '/panel.css', '/invite.js', '/nozoom.js', '/bfcache.js', '/public-switch.js', '/room-client.js', '/replay.js', '/shared/tape.js', '/help.js', '/phong/', '/phong/index.html', '/phong/phong.js', '/i18n.js', '/names.js', '/dom.js', '/vendor/qrcode.mjs', '/manifest.webmanifest', '/pwa-192.png', '/favicon-v2-16.png', '/favicon-v2-32.png', '/apple-touch-icon.png',
  '/logos/hub.svg', '/logos/pikachu.svg', '/logos/dao-vang.svg', '/logos/do-min.svg', '/logos/bau-cua.svg', '/logos/co-caro.svg', '/logos/noi-4.svg', '/logos/ban-tau.svg',
  '/room.css', '/nokia/nokia.css', '/nokia/room.js', '/nokia/lcd.js',
  '/nokia/snake/', '/nokia/snake/game.js', '/nokia/snake/index.html', '/shared/games/nokia/snake/logic.js', '/logos/snake.svg', '/nokia/bantumi/', '/nokia/bantumi/game.js', '/nokia/bantumi/index.html',
  '/shared/games/nokia/bantumi/logic.js', '/logos/bantumi.svg', '/nokia/pairs/', '/nokia/pairs/game.js', '/nokia/pairs/index.html', '/shared/games/nokia/pairs/logic.js', '/logos/pairs.svg', '/nokia/logic/',
  '/nokia/logic/game.js', '/nokia/logic/index.html', '/shared/games/nokia/logic/logic.js', '/logos/logic.svg', '/nokia/rapid-roll/', '/nokia/rapid-roll/game.js', '/nokia/rapid-roll/index.html', '/shared/games/nokia/rapid-roll/logic.js',
  '/logos/rapid-roll.svg', '/nokia/space-impact/', '/nokia/space-impact/game.js', '/nokia/space-impact/index.html', '/shared/games/nokia/space-impact/logic.js', '/logos/space-impact.svg', '/nokia/bounce/', '/nokia/bounce/game.js',
  '/nokia/bounce/index.html', '/shared/games/nokia/bounce/logic.js', '/logos/bounce.svg',
  '/o-an-quan/', '/o-an-quan/index.html', '/o-an-quan/style.css', '/o-an-quan/game.js', '/shared/games/o-an-quan/logic.js', '/logos/o-an-quan.svg',
  '/co-ganh/', '/co-ganh/index.html', '/co-ganh/style.css', '/co-ganh/game.js', '/shared/games/co-ganh/logic.js', '/logos/co-ganh.svg',
  '/co-tuong/', '/co-tuong/index.html', '/co-tuong/style.css', '/co-tuong/game.js', '/shared/games/co-tuong/logic.js', '/logos/co-tuong.svg',
  '/loto/', '/loto/index.html', '/loto/style.css', '/loto/game.js', '/shared/games/loto/logic.js', '/loto/voice.js', '/loto/penalty.js', '/loto/music.js', '/logos/loto.svg',
  '/soi/', '/soi/index.html', '/soi/style.css', '/soi/game.js', '/shared/games/soi/logic.js', '/logos/soi.svg',
  '/undercover/', '/undercover/index.html', '/undercover/style.css', '/undercover/game.js', '/shared/games/gian-diep/logic.js', '/logos/undercover.svg',
  '/undercover/ui.js', '/undercover/roster.js', '/undercover/help.js', '/undercover/ui-kit/tokens.css',
  '/undercover/ai.js', '/fonts/be-vietnam-pro/font.css',
  '/solo.css', '/swipe.js',
  '/2048/', '/2048/index.html', '/2048/style.css', '/2048/game.js', '/shared/games/2048/logic.js', '/logos/2048.svg',
  '/tetris/', '/tetris/index.html', '/tetris/style.css', '/tetris/game.js', '/shared/games/tetris/logic.js', '/logos/tetris.svg',
  '/sudoku/', '/sudoku/index.html', '/sudoku/style.css', '/sudoku/game.js', '/shared/games/sudoku/logic.js', '/logos/sudoku.svg',
  '/co-caro/', '/co-caro/index.html', '/co-caro/style.css', '/co-caro/game.js', '/shared/games/co-caro/logic.js',
  '/noi-4/', '/noi-4/index.html', '/noi-4/style.css', '/noi-4/game.js', '/shared/games/noi-4/logic.js',
  '/ban-tau/', '/ban-tau/index.html', '/ban-tau/style.css', '/ban-tau/game.js', '/shared/games/ban-tau/logic.js',
  '/bau-cua/', '/bau-cua/index.html', '/bau-cua/style.css', '/bau-cua/game.js', '/shared/games/bau-cua/logic.js',
  '/bau-cua/assets/nai.webp', '/bau-cua/assets/bau.webp', '/bau-cua/assets/ga.webp', '/bau-cua/assets/ca.webp', '/bau-cua/assets/cua.webp', '/bau-cua/assets/tom.webp',
  '/do-min/', '/do-min/index.html', '/do-min/style.css', '/do-min/game.js', '/shared/games/do-min/logic.js',
  '/do-min/skins/face/smileface.svg', '/do-min/skins/xp/cellup.svg', '/do-min/skins/xp/celldown.svg',
  '/pikachu/', '/pikachu/index.html', '/pikachu/style.css', '/pikachu/app.js', '/shared/games/pikachu/logic.js',
  '/pikachu/images/tiles.webp', '/pikachu/images/thumb.webp',
  '/pikachu/sound/sound1.mp3', '/pikachu/sound/sound2.mp3', '/pikachu/sound/sound4.mp3', '/pikachu/sound/sound5.mp3',
  '/dao-vang/', '/dao-vang/index.html', '/dao-vang/style.css', '/dao-vang/game.js', '/shared/games/dao-vang/logic.js',
  '/dao-vang/assets/atlas.webp', '/dao-vang/assets/atlas.json',
  '/dao-vang/assets/audio/boom.m4a', '/dao-vang/assets/audio/down.m4a', '/dao-vang/assets/audio/goal.m4a', '/dao-vang/assets/audio/hvBad.m4a', '/dao-vang/assets/audio/hvCool.m4a', '/dao-vang/assets/audio/hvGood.m4a', '/dao-vang/assets/audio/scoreAdd.m4a', '/dao-vang/assets/audio/up.m4a', '/dao-vang/assets/audio/upfinish.m4a', '/dao-vang/assets/audio/win.m4a',
  '/dao-vang/assets/bg1.jpg', '/dao-vang/assets/bg2.jpg', '/dao-vang/assets/bg3.jpg', '/dao-vang/assets/bg4.jpg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r ?? caches.match('/index.html'))),
  );
});
