const M = document.querySelector('main'), esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
let key = localStorage.getItem('approve') ?? '';
const call = (p, body) => fetch('/api/' + p, { method: body ? 'POST' : 'GET', headers: { 'x-key': key, 'content-type': 'application/json' }, body: body && JSON.stringify(body) });
const ask = bad => { M.innerHTML = `<h1>Approve posts</h1><form><input type="password" aria-label="Key" placeholder="Your key" autocomplete="current-password"><button class="main">Open</button></form>${bad ? '<p class="msg bad">That key didn’t work.</p>' : ''}`; };
const buttons = (id, type) => `<div class="row"><button class="main" data-id="${id}" data-type="${type}" data-ok="1">Approve</button><button class="ghost" data-id="${id}" data-type="${type}">Reject</button></div>`;
async function load() {
  const r = await call('queue').catch(() => null);
  if (r?.status === 401) return ask(!!key);
  if (!r?.ok) { M.innerHTML = '<p class="msg bad">The queue didn’t load. Reload to try again.</p>'; return; }
  const q = await r.json();
  const why = p => p.why ? `<span class="chip">${esc(p.why)}</span>` : '';
  M.innerHTML = `<h1>Approve posts</h1><h2>${q.posts.length ? 'Posts waiting' : 'No posts waiting'}</h2>` + q.posts.map(p => `<div class="item">${why(p)}${p.question ? `<small>${esc(p.question)}</small>` : ''}<p>${esc(p.text)}</p>${p.image ? (p.kind === 'clip' ? `<video data-src="${esc(p.image)}" controls playsinline></video>` : `<img data-src="${esc(p.image)}" alt="">`) : ''}${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">${esc(p.url)}</a>` : ''}<small>${esc(p.visitor ? p.place || 'No place given' : p.source)}, ${new Date(p.at).toLocaleString('en-GB')}</small>${buttons(p.id, 'post')}</div>`).join('')
    + `<h2>${q.replies.length ? 'Replies waiting' : 'No replies waiting'}</h2>` + q.replies.map(a => `<div class="item">${why(a)}<p>${esc(a.text)}</p><small>on: ${esc(a.about)}</small>${buttons(a.id, 'reply')}</div>`).join('')
    + '<h2>Live today</h2>' + q.live.map(p => `<div class="item live">${p.image && p.kind !== 'clip' ? `<img src="${esc(p.image)}" alt="">` : '<span></span>'}<span>${esc(p.text)} <small>${esc(p.source || p.place)}</small></span><button class="ghost" data-id="${p.id}" data-type="post" data-ask="1">Take down</button></div>`).join('')
    + `<h2>${q.away.length ? 'Turned away by the AI' : 'Nothing turned away'}</h2>` + q.away.map(p => `<div class="item away"><span>${esc(p.text || 'No words')} <small>${esc(p.who)}</small></span><button class="ghost" data-id="${p.id}" data-type="${p.type}" data-ok="1">Allow</button>${why(p)}</div>`).join('')
    + `<h2>AI</h2><p>${q.ai ? (q.ai.ok ? `Last answered ${new Date(q.ai.ok).toLocaleString('en-GB')}.` : 'Never answered.') + (q.ai.error ? ` Not answering now: ${esc(q.ai.error)}` : '') : 'Not used yet.'}</p>`
    + `<h2>Storage</h2><p>${Math.round(q.used / 1e6)} of ${q.room / 1e6} MB used by photos and videos.</p>`
    + `<h2>Sources</h2><p>${q.sources - q.silent.length} of ${q.sources} answering.</p>` + q.silent.map(s => `<div class="item"><p>${esc(s.name)}</p><small>${s.ok ? 'Last read ' + new Date(s.ok).toLocaleString('en-GB') : 'Never read'}: ${esc(s.error)}</small></div>`).join('');
  // Files waiting for approval are private, so they are fetched with the key.
  for (const e of M.querySelectorAll('[data-src]')) { const s = e.dataset.src; e.src = s.startsWith('/media/') ? URL.createObjectURL(await (await fetch(s, { headers: { 'x-key': key } })).blob()) : s; }
}
M.addEventListener('submit', e => { e.preventDefault(); key = M.querySelector('input').value.trim(); localStorage.setItem('approve', key); load(); });
M.addEventListener('click', async e => {
  const b = e.target.closest('[data-id]'); if (!b) return;
  if (b.dataset.ask && !confirm('Take this post down for good?')) return;
  b.disabled = true; const r = await call('decide', { type: b.dataset.type, id: b.dataset.id, ok: !!b.dataset.ok }).catch(() => null);
  if (r?.ok) load(); else { b.disabled = false; b.textContent = 'Didn’t save, try again'; }
});
load();
