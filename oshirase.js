const NEWS = [
  { id: 'start', date: '12月28日', title: '事務マニュアルができました',
    body: '受付と入力を中心に、見られるようになりました。\n「準備中」のページは、これから作ります。\nまちがいや、わかりにくい所は、ページの一番下のボタンから教えてください。' },
];

const GUIDE = [
  { i: '📘', t: 'ようこそ', b: '受付や入力で「どうするんだっけ？」と思ったときに、すぐ調べられるマニュアルです。\n読むのは1分です。' },
  { i: '👇', t: '画面の下を見てください', bar: 'all', b: 'ボタンが5つ並んでいます。\nこれが「ナビゲーションバー」です。\n動画のほかは、どのページでも、いつもここにあります。\n1つずつ説明します。' },
  { i: '🏠', t: 'ホーム', bar: [1], b: 'いつでも、最初の画面へもどれます。\nホームで「受付」「入力」などの仕事を選びます。\nページの中の青い文字を押すと、くわしいページが開きます。' },
  { i: '←', t: 'もどる と 上へ', bar: [0, 2], b: '「もどる」は、1つ前のページへ。\n「上へ」は、いまのページの一番上へ。' },
  { i: '🔍', t: 'さがす', bar: [3], b: '言葉を入れて、ページをさがします。\nひらがなでも見つかります。\n例：りふぃる、こうひ' },
  { i: '💬', t: '質問ボックス', bar: [4], b: '質問や、まちがいを送れます。名前はいりません。\n患者さんの名前や番号は、書かないでください。' },
  { i: '📲', t: 'ホーム画面に追加', add: true, b: '画面にアイコンができて、すぐに開けます。' },
  { i: '⚠️', t: '迷ったら、薬剤師へ', b: '「仮案・確認待ち」のページは、まだ確認中です。\nマニュアルとちがうときや、迷ったときは、薬剤師に聞いてください。\nこの説明は、右上の❓でまた読めます。' },
];
if (LOG_URL) GUIDE[GUIDE.length - 1].b += '\nどのページが開かれたかを、記録しています。名前は記録しません。';

(() => {
  // 覚えておく所。使えないブラウザでは、開いているあいだだけ覚える
  const memo = {};
  const get = (store, k) => { try { return store().getItem(k); } catch (e) { return memo[k] || null; } };
  const set = (store, k, v) => { memo[k] = v; try { store().setItem(k, v); } catch (e) { /* 覚えられないだけ */ } };
  const local = () => localStorage;
  const session = () => sessionStorage;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;').replace(/\n/g, '<br>');

  const css = document.createElement('style');
  css.textContent = `
header{gap:8px}header b{min-width:0}
.hbt{flex:none;position:relative;width:44px;height:44px;border:0;border-radius:50%;background:#fff;font-size:21px;line-height:1;padding:0;cursor:pointer}
.hbt:first-of-type{margin-left:auto}
.hbt i{position:absolute;right:-1px;top:-1px;width:15px;height:15px;border-radius:50%;background:#e0452e;border:2px solid #fff}
.pop{border:0;border-radius:22px;padding:0;width:min(92vw,460px);max-height:86vh;color:#2b2418;box-shadow:0 12px 40px rgba(0,0,0,.35)}
.pop::backdrop{background:rgba(0,0,0,.5)}
.pop .pb{padding:20px 20px 18px}.pop h2{margin:0 0 10px;padding:0;border:0;font-size:23px;line-height:1.4;color:#2f7d4f}
.pop p{margin:0;font-size:18px;line-height:1.75}
.pop .big{font-size:46px;line-height:1.2;text-align:center}.pop .gt{text-align:center}
.pop .gb{min-height:9.2em}
.pop.nav{overflow:visible;margin-bottom:0}.pop.nav .pb{overflow:auto;max-height:inherit;box-sizing:border-box}
.pop.nav::after{content:'';position:absolute;left:50%;bottom:-17px;margin-left:-18px;border:18px solid transparent;border-bottom:0;border-top-color:#fff}
@media(max-height:660px){.pop.nav .big{display:none}.pop.nav .gb{min-height:0}.pop.nav p{font-size:16px;line-height:1.6}}
nav.bar.hl{outline:4px solid #e0452e;outline-offset:-4px}
nav.bar .hl{outline:4px solid #e0452e;outline-offset:1px}
.pop .dots{text-align:center;letter-spacing:7px;color:#cfd8d2;font-size:15px;margin:10px 0}.pop .dots b{color:#2f7d4f}
.pop .pbs{display:flex;gap:10px;margin-top:12px}
.pop button.pbt{flex:1;min-height:52px;border-radius:16px;border:2px solid #2f7d4f;background:#fff;color:#2f7d4f;font-size:18px;font-weight:700;cursor:pointer}
.pop button.pbt.main{background:#2f7d4f;color:#fff}
.pop label{display:flex;align-items:center;gap:10px;margin-top:14px;font-size:17px;padding:6px 0}.pop label input{width:26px;height:26px;flex:none}
.pop .nw{border-top:1.5px solid #ecdcc0;padding:14px 0}.pop .nw:first-of-type{border-top:0;padding-top:0}
.pop .nw small{color:#7a6f5c;font-size:15px}.pop .nw h3{margin:2px 0 6px;font-size:20px;line-height:1.45}
.pop .nw a{display:inline-block;margin-top:8px;font-weight:700}
.adt{display:flex;gap:6px;margin:12px 0}.adt button{flex:1;min-height:46px;border:2px solid #cfd8d2;border-radius:12px;background:#fff;color:#2b2418;font-size:16px;font-weight:700;padding:0 4px;cursor:pointer}
.adt button[aria-pressed=true]{border-color:#2f7d4f;background:#e6f3ea;color:#1f5a38}
.pop button.adb{width:100%}.pop .adm{font-weight:700;color:#1f5a38;margin:8px 0}.pop .adn{font-size:15px;color:#7a6f5c}
.pop .adj{display:block;margin:14px auto 0;padding:8px 14px;border:0;background:none;color:#1f6fd0;font-size:17px;font-weight:700;text-decoration:underline;cursor:pointer}
.ads{list-style:none;margin:0;padding:0}.ads li{display:flex;align-items:center;gap:12px;padding:8px 0;border-top:1.5px solid #ecdcc0;line-height:1.5}.ads li:first-child{border-top:0}
.ads svg{flex:none}.ads b,.ads small{display:block}.ads b{font-size:18px}.ads small{font-size:15px;color:#5f5646}
.pop .new{background:#e0452e;color:#fff;border-radius:8px;font-size:13px;padding:2px 8px;margin-left:8px;font-weight:700}`;
  document.head.append(css);

  const header = document.querySelector('header');
  header.querySelector('.home')?.remove(); // ホームは、下のバーにある
  header.insertAdjacentHTML('beforeend', '<button class="hbt" id="hNews" aria-label="お知らせ">🔔</button><button class="hbt" id="hGuide" aria-label="使いかた">❓</button>');
  const pop = document.createElement('dialog');
  pop.className = 'pop';
  document.body.append(pop);
  let onClose = null;
  const bar = document.querySelector('nav.bar');
  const place = document.createElement('style'); // バーの高さに合わせる分
  document.head.append(place);
  // 使いかたで、下のバーを指す。which がなければ、もとにもどす
  function point(which) {
    bar.classList.toggle('hl', which === 'all');
    [...bar.children].forEach((b, k) => b.classList.toggle('hl', Array.isArray(which) && which.includes(k)));
    pop.classList.toggle('nav', !!which);
    const h = Math.ceil(bar.getBoundingClientRect().height);
    place.textContent = which ? `.pop.nav{top:auto;bottom:${h + 24}px;max-height:calc(100vh - ${h + 40}px);max-height:calc(100dvh - ${h + 40}px)}.pop.nav::backdrop{bottom:${h}px;height:auto}` : '';
  }
  pop.addEventListener('close', () => { point(); addAddress(false); const f = onClose; onClose = null; f?.(); });
  // 外側を押しても閉じる
  pop.addEventListener('click', e => { if (e.target === pop) pop.close(); });

  const seen = () => (get(local, 'aoiNews') || '').split(',');
  const unread = () => NEWS.filter(n => !seen().includes(n.id));
  function mark() {
    const b = document.getElementById('hNews');
    b.querySelector('i')?.remove();
    if (unread().length) b.insertAdjacentHTML('beforeend', '<i></i>');
  }
  function show(html, after, which) {
    pop.innerHTML = `<div class="pb">${html}</div>`;
    onClose = after || null;
    addAddress(false);
    point(which);
    if (!pop.open) pop.showModal();
    pop.scrollTop = 0;
  }

  function openNews(list, title) {
    const fresh = unread().map(n => n.id);
    show(`<h2>🔔 ${title}</h2>` + (list.length ? list.map(n =>
      `<div class="nw"><small>${esc(n.date)}</small>${fresh.includes(n.id) ? '<span class="new">新しい</span>' : ''}<h3>${esc(n.title)}</h3><p>${esc(n.body)}</p>${n.link ? `<a href="${esc(n.link[0])}">${esc(n.link[1])} →</a>` : ''}</div>`).join('') : '<p>いまは、お知らせはありません。</p>') +
      '<div class="pbs"><button class="pbt main" data-x>閉じる</button></div>', () => {
      set(local, 'aoiNews', NEWS.map(n => n.id).join(','));
      mark();
    });
    pop.querySelectorAll('[data-x],.nw a').forEach(b => b.addEventListener('click', () => pop.close()));
  }

  function openGuide(n, after) {
    const g = GUIDE[n], last = n === GUIDE.length - 1;
    show(`<div class="big">${g.add ? '<img src="icon/icon-192.png" alt="" width="84" height="84">' : g.i}</div><h2 class="gt">${esc(g.t)}</h2><div class="gb"><p>${esc(g.b)}</p>${g.add ? '<div class="adx"></div>' : ''}${n ? '' : '<button class="adj" data-j>📲 ホーム画面に追加する</button>'}</div>
<div class="dots" aria-label="${GUIDE.length}枚中の${n + 1}枚目">${GUIDE.map((_, k) => k === n ? '<b>●</b>' : '●').join('')}</div>
<div class="pbs">${n ? '<button class="pbt" data-p>まえ</button>' : '<button class="pbt" data-x>とじる</button>'}<button class="pbt main" data-n autofocus>${last ? 'はじめる' : 'つぎ'}</button></div>
<label><input type="checkbox" ${get(local, 'aoiGuide') === 'off' ? 'checked' : ''}>次から、自動で出さない</label>`, after, g.bar);
    if (g.add) { addAddress(true); addShow(pop.querySelector('.adx')); }
    pop.querySelector('[data-n]').onclick = () => last ? pop.close() : openGuide(n + 1, after);
    const j = pop.querySelector('[data-j]');
    if (j) j.onclick = () => openGuide(GUIDE.findIndex(x => x.add), after);
    const p = pop.querySelector('[data-p]'), x = pop.querySelector('[data-x]');
    if (p) p.onclick = () => openGuide(n - 1, after);
    if (x) x.onclick = () => pop.close();
    pop.querySelector('input').onchange = e => set(local, 'aoiGuide', e.target.checked ? 'off' : 'on');
  }

  document.getElementById('hNews').onclick = () => openNews(NEWS, 'お知らせ');
  document.getElementById('hGuide').onclick = () => openGuide(0);
  mark();

  // 開いたとき：使いかた（消すまで、開くたびに1回）→ 新しいお知らせ
  const news = () => { const u = unread(); if (u.length) openNews(u, '新しいお知らせ'); };
  if (get(local, 'aoiGuide') !== 'off' && !get(session, 'aoiGuideShown')) {
    set(session, 'aoiGuideShown', '1');
    openGuide(0, news);
  } else news();
})();
