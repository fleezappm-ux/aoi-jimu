const LOG_URL = 'https://script.google.com/macros/s/AKfycbzByLhtFoMRIBuHjXzXacG37sH3aNjjAVT9DuEDnFeF8Df0XE0jWjkREe2zQcOFt6DD/exec';
const LOG_HOST = /\.github\.io$/; // 公開したページだけで記録する（作っている途中のものは記録しない）

let logMark = '', logLast = '';
try { logMark = localStorage.getItem('aoiMark') || ''; } catch (e) { /* 覚えられないだけ */ }
{
  const m = new URLSearchParams(location.search).get('s');
  if (m) { logMark = m.slice(0, 40); try { localStorage.setItem('aoiMark', logMark); } catch (e) { /* 同じ */ } }
}
function logOpen(page) {
  if (!LOG_URL || !LOG_HOST.test(location.hostname) || page === logLast) return;
  logLast = page;
  try {
    const phone = /iPhone|iPad|Android|Mobile/i.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    fetch(LOG_URL, { method: 'POST', mode: 'no-cors', keepalive: true, body: JSON.stringify({ p: page, d: phone ? 'スマホ' : 'パソコン', s: logMark }) }).catch(() => {});
  } catch (e) { /* 記録できないだけ */ }
}
