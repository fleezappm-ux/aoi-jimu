const QBOX_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSe2x8WTCVpmKV6TJt90-s00RmCR9oF-O5R89qwCtxDmmFlngw/viewform?usp=pp_url&entry.712870330=%E3%83%9A%E3%83%BC%E3%82%B8%E5%90%8D';

const QBOX_LABEL = '💬 このページのご意見・質問・まちがいの訂正';
const QBOX_MARK = /ページ名|%E3%83%9A%E3%83%BC%E3%82%B8%E5%90%8D/gi;

function qboxHref(page) {
  return QBOX_URL ? QBOX_URL.replace(QBOX_MARK, encodeURIComponent(page || '')) : '#';
}
function qboxButton(page) {
  const esc = String(page).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return `<div class="qbx"><a data-qb="${esc}">${QBOX_LABEL}</a></div>`;
}
function qboxSync(current) {
  document.querySelectorAll('a[data-qb]').forEach(a => {
    a.href = qboxHref(a.dataset.qb || current);
    if (QBOX_URL) { a.target = '_blank'; a.rel = 'noopener'; }
  });
}
let qboxTimer;
function qboxToast() {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.style.cssText = 'position:fixed;left:12px;right:12px;bottom:24px;z-index:99;background:#1f5a38;color:#fff;border-radius:16px;padding:12px 14px;font-size:17px;font-weight:700;text-align:center';
    document.body.append(t);
  }
  t.textContent = '質問ボックスは、準備中です。もう少し待ってください。';
  t.style.display = 'block';
  clearTimeout(qboxTimer);
  qboxTimer = setTimeout(() => { t.style.display = 'none'; }, 3000);
}
document.addEventListener('click', e => {
  if (QBOX_URL || !e.target.closest('a[data-qb]')) return;
  e.preventDefault();
  qboxToast();
});
