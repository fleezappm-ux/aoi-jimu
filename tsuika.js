const ADD_DEV = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ? 'iphone' : /Android/i.test(navigator.userAgent) ? 'android' : 'pc';
const ADD_DONE = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let addPrompt = null, addHome = null;

if (ADD_DEV !== 'iphone') document.head.insertAdjacentHTML('beforeend', '<link rel="manifest" href="manifest.webmanifest">');
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); addPrompt = e; });

const addIcon = d => `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#1f6fd0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ADD_I = {
  share: addIcon('<path d="M8 9H5v12h14V9h-3M12 15V2.5M8 6l4-3.5L16 6"/>'),
  dots: addIcon('<g fill="#1f6fd0"><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/></g>'),
  vdots: addIcon('<g fill="#1f6fd0"><circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/></g>'),
  plus: addIcon('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>'),
  inst: addIcon('<path d="M12 3v10M8 9l4 4 4-4M4 15v5h16v-5"/>'),
  ok: addIcon('<path d="M5 12.5l4.5 4.5L19 7"/>'),
};
const ADD_HOW = {
  iphone: { name: 'iPhone', note: 'Safari（サファリ）で開いているときのやり方です。', steps: [
    ['dots', '画面の右下の「…」を押す', '「…」がなければ、つぎへ'],
    ['share', '「共有」を押す', '四角から矢印が出ている絵です'],
    ['plus', '「ホーム画面に追加」を押す', '見つからないときは「その他」を押すか、上へ動かします'],
    ['ok', '右上の「追加」を押す', ''],
  ] },
  android: { name: 'Android', note: 'Chrome（クローム）で開いているときのやり方です。', steps: [
    ['vdots', '画面の右上の「⋮」を押す', ''],
    ['plus', '「ホーム画面に追加」を押す', '「アプリをインストール」と出ることもあります'],
    ['ok', '「追加」か「インストール」を押す', ''],
  ] },
  pc: { name: 'パソコン', note: '', steps: [
    ['inst', 'アドレスの右はしの、追加の絵を押す', 'なければ、右上の「⋮」か「…」を押して、つぎのように進みます'],
    ['vdots', 'Chrome のとき', '「キャスト、保存、共有」→「ページをアプリとしてインストール」'],
    ['dots', 'Edge のとき', '「その他のツール」→「アプリ」→「このサイトをアプリとしてインストール」'],
    ['ok', '「インストール」を押す', ''],
  ] },
};

function addAddress(on) {
  try {
    if (on && addHome === null && ADD_DEV === 'iphone') {
      addHome = location.href;
      history.replaceState(history.state, '', location.pathname + (logMark ? '?s=' + encodeURIComponent(logMark) : ''));
    } else if (!on && addHome !== null) {
      history.replaceState(history.state, '', addHome);
      addHome = null;
    }
  } catch (e) { /* アドレスを変えられないだけ */ }
}

function addShow(box, dev = ADD_DEV, open = false, msg = '') {
  const h = ADD_HOW[dev], can = dev === ADD_DEV && addPrompt;
  box.innerHTML = `<div class="adt">${Object.keys(ADD_HOW).map(k => `<button data-d="${k}" aria-pressed="${k === dev}">${ADD_HOW[k].name}</button>`).join('')}</div>` +
    (ADD_DONE && dev === ADD_DEV ? '<p class="adm">もう追加してあります。</p>' :
      (msg ? `<p class="adm">${msg}</p>` : '') +
      (open ? '' : `<button class="pbt main adb">📲 ${can ? 'ホーム画面に追加する' : 'やり方を見る'}</button>`) +
      (open ? `<ol class="ads">${h.steps.map(s => `<li>${ADD_I[s[0]]}<span><b>${s[1]}</b>${s[2] ? `<small>${s[2]}</small>` : ''}</span></li>`).join('')}</ol>${h.note ? `<p class="adn">${h.note}</p>` : ''}` : ''));
  box.querySelectorAll('[data-d]').forEach(b => { b.onclick = () => addShow(box, b.dataset.d, open); });
  const go = box.querySelector('.adb');
  if (go) go.onclick = async () => {
    const p = can;
    if (!p) return addShow(box, dev, true);
    addPrompt = null; // 1回しか使えない
    try {
      p.prompt();
      const r = await p.userChoice;
      addShow(box, dev, r.outcome !== 'accepted', r.outcome === 'accepted' ? '追加しました。「事務マニュアル」のアイコンから開けます。' : '');
    } catch (e) { addShow(box, dev, true); }
  };
}
