{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ico = (n, c = '') => `<svg class="i ${c}" aria-hidden="true"><use href="#${n}"/></svg>`;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const S = window.SITE, ar = n => n.toLocaleString('ar-SA-u-nu-arab');
$('#yr').textContent = new Date().getFullYear();

/* ---------- رسمة الشبكة العصبية على السبورة ---------- */
{
  const L = [[[172, 30], [172, 76], [172, 122]], [[95, 14], [95, 56], [95, 98], [95, 138]], [[18, 48], [18, 104]]];
  let n = 0, h = '';
  for (let i = 0; i < 2; i++) for (const a of L[i]) for (const b of L[i + 1]) {
    const dx = b[0] - a[0], dy = b[1] - a[1], k = 11 / Math.hypot(dx, dy);
    h += `<path pathLength="1" style="--n:${8 + i * 5 + (n++ % 5)};stroke-width:1.5;opacity:.75" d="M${a[0] + dx * k} ${a[1] + dy * k}L${b[0] - dx * k} ${b[1] - dy * k}"/>`;
  }
  L.forEach((c, i) => c.forEach((p, j) => h += `<circle pathLength="1" class="${(i + j) % 3 == 1 ? 'y' : ''}" style="--n:${i * 3 + j}" cx="${p[0]}" cy="${p[1]}" r="9"/>`));
  $('#net').innerHTML = h;
}

/* ---------- السبورة: الرسم بالطباشير ---------- */
{
  const cv = $('#chalkboard'), g = cv.getContext('2d');
  let col = '246,243,255', last = null, w = 0;
  const fit = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    if (cv.clientWidth === w) return;            // تغيّر الارتفاع وحده (شريط المتصفح في الجوال) لا يمسح الرسم
    w = cv.clientWidth; cv.width = w * d; cv.height = cv.clientHeight * d; g.setTransform(d, 0, 0, d, 0, 0);
  };
  fit(); addEventListener('resize', fit);
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left), (e.clientY - r.top)]; };
  const dab = (a, b) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, len / 1.4);
    for (let i = 0; i < n; i++) {
      const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n;
      for (let k = 0; k < 7; k++) {
        const t = Math.random() * 6.3, r = Math.sqrt(Math.random()) * 3.4, s = .6 + Math.random() * 1.3;
        g.fillStyle = `rgba(${col},${.25 + Math.random() * .6})`;
        g.fillRect(x + Math.cos(t) * r, y + Math.sin(t) * r, s, s);
      }
    }
  };
  cv.addEventListener('pointerdown', e => { if (e.button) return; last = pt(e); cv.setPointerCapture(e.pointerId); dab(last, last); });
  cv.addEventListener('pointermove', e => {
    if (!last) return;
    for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const p = pt(q); dab(last, p); last = p; }
  });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => last = null);
  const st = [...$('#sticks').children];
  const pick = b => { st.forEach(x => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; }); col = b.dataset.c; };
  pick(st[0]);
  st.forEach((b, i) => {
    b.onclick = () => pick(b);
    b.onkeydown = e => { const m = { ArrowLeft: 1, ArrowDown: 1, ArrowRight: -1, ArrowUp: -1 }[e.key]; if (m) { e.preventDefault(); const n = st[(i + m + st.length) % st.length]; pick(n); n.focus(); } };
  });
  $('#wipe').onclick = () => {
    const done = () => { g.clearRect(0, 0, cv.clientWidth + 1, cv.clientHeight + 1); };
    if (calm) return done();
    cv.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 100% 0 0)' }], { duration: 420, easing: 'ease-in-out' }).onfinish = done;
  };
}

/* ---------- الصورة الشخصية ---------- */
{
  const rings = `<svg class="ring" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${[90, 140, 190, 240, 290].map(r => `<circle cx="200" cy="215" r="${r}"/>`).join('')}</svg>`;
  $('#me').innerHTML = rings + (S.photo ? `<img src="${esc(S.photo)}" alt="عزام الراشدي" decoding="async">` : '<b aria-hidden="true">ع</b><span class="tag">مكان الصورة الشخصية</span>');
  const put = (el, src, alt) => { if (src) { el.hidden = false; el.innerHTML = `<img src="${esc(src)}" alt="${alt}" loading="lazy" decoding="async">`; } };
  put($('#work'), S.photoWork, 'عزام الراشدي يقدّم دورة في القاعة وخلفه شاشة العرض');
  put($('#face'), S.photoContact, 'عزام الراشدي');
}

/* ---------- المسيرة ---------- */
if (S.journey?.length) {
  $('#path').hidden = false;
  $('#path').innerHTML = S.journey.map((s, i) => `<li class="rv" style="--dl:${i * .15}s"><b>${esc(s.when)}</b><h3>${esc(s.title)}</h3><p>${esc(s.note)}</p></li>`).join('');
}

/* ---------- المشاريع ---------- */
const arts = [
  `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="300" fill="#ffd84f"/><circle cx="292" cy="112" r="150" fill="#ffe99a"/><path d="M0 300c60-120 150-150 230-96s130 40 170-10v106Z" fill="#4b32f0"/><path d="M0 300c80-60 160-70 240-30s120 20 160 0v30Z" fill="#1d1560"/><circle cx="292" cy="112" r="46" fill="#fff"/><path d="M200 214V96m0 0h64l-16 20 16 20h-64" fill="#ff9ecb" stroke="#15112f" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="300" fill="#b9adff"/><g transform="rotate(-10 200 150)"><rect x="96" y="70" width="208" height="150" rx="22" fill="#1d1560"/><rect x="110" y="84" width="180" height="122" rx="12" fill="#faf9ff"/><rect x="190" y="102" width="82" height="12" rx="6" fill="#4b32f0"/><rect x="214" y="124" width="58" height="9" rx="4.500" fill="#cfc6ff"/><rect x="126" y="102" width="48" height="86" rx="10" fill="#ffd84f"/><rect x="190" y="150" width="36" height="38" rx="9" fill="#ff9ecb"/><rect x="236" y="150" width="36" height="38" rx="9" fill="#cfc6ff"/></g><path d="m292 196 14 58 14-22 26-4Z" fill="#fff" stroke="#15112f" stroke-width="5" stroke-linejoin="round"/></svg>`,
];
const colors = ['#4b32f0', '#ffffff', '#ff9ecb', '#b9adff', '#ffd84f'];
const cover = (p, i) => p.image
  ? (p.phone ? `<img class="ph" src="${esc(p.image)}" alt="لقطة من ${esc(p.title)}" loading="lazy" decoding="async">` : `<img src="${esc(p.image)}" alt="${esc(p.alt || p.title)}" loading="lazy" decoding="async">`)
  : arts[i % 2];
$('#grid').innerHTML = S.projects.map((p, i) => {
  const big = i === 0 || p.big, k = S.projects.slice(0, i).filter((q, n) => n && !q.big).length;
  const cov = big && p.phone ? `<div class="duo">${cover(p, i)}<img class="ph" src="${esc(p.image2 || p.image)}" alt="" loading="lazy" decoding="async"></div>` : cover(p, i);
  return `<article class="pj rv ${big ? 'big' : ''} ${big && i ? 'alt' : ''} ${big && !p.phone && !p.embed ? 'photo' : ''}" style="--cv:${colors[i % 5]};--dl:${big ? 0 : k * .1}s">${big ? '' : `<div class="cover">${cov}</div>`}
  <div class="txt"><small>${esc(p.kind)}${p.sample ? '<span class="tag">نموذج</span>' : ''}</small><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p>${p.stat ? `<div class="stat"><b>${esc(p.stat[0])}</b> ${esc(p.stat[1])}</div>` : ''}
  <button class="more open" data-i="${i}" aria-haspopup="dialog">التفاصيل<span class="vh"> عن ${esc(p.title)}</span>${ico('left')}</button>${p.embed ? `<button class="btn b-ink try" data-e="${i}">جرّبه الآن</button>` : ''}</div>${big ? `<div class="cover">${cov}</div>` : ''}</article>`;
}).join('');
const dlg = $('#pj'), app = $('#app');
const play = p => {
  if (dlg.open) dlg.close();
  app.innerHTML = `<div class="appbar"><b>${esc(p.title)}</b><button class="btn" data-shut>${ico('x-i')}العودة إلى الموقع</button></div><iframe src="${esc(p.embed)}" title="${esc(p.title)}"></iframe>`;
  app.showModal(); document.documentElement.style.overflow = 'hidden';
};
app.addEventListener('close', () => { app.innerHTML = ''; document.documentElement.style.overflow = ''; });
dlg.addEventListener('click', e => { const t = e.target.closest('[data-try]'); if (t) play(S.projects[t.dataset.try]); });
$('#grid').onclick = e => {
  const t = e.target.closest('.try'); if (t) return play(S.projects[t.dataset.e]);
  const b = e.target.closest('.open'); if (!b) return;
  const i = +b.dataset.i, p = S.projects[i];
  dlg.innerHTML = `<div class="sheet ${p.image2 && !p.phone ? 'two' : ''}"><button class="round shut" data-shut aria-label="إغلاق">${ico('x-i')}</button><div class="cover" style="background:${colors[i % 5]}">${cover(p, i)}${p.image2 && !p.phone ? `<img src="${esc(p.image2)}" alt="${esc(p.alt2 || '')}" decoding="async">` : ''}</div>
  <div class="body"><p>${esc(p.kind)}</p><h3 id="pjt">${esc(p.title)}</h3>${p.details.map(t => `<p>${esc(t)}</p>`).join('')}<ul>${p.points.map(t => `<li>${ico('check')}${esc(t)}</li>`).join('')}</ul>
  ${p.embed ? `<button class="btn b-ink" data-try="${i}">جرّبه الآن</button>` : p.url ? `<a class="btn b-ink" href="${esc(p.url)}" target="_blank" rel="noopener">افتح المشروع ${ico('upleft')}</a>` : p.sample ? `<span class="tag" style="align-self:start;margin-top:auto">يُضاف رابط المشروع هنا</span>` : ''}</div></div>`;
  dlg.showModal(); dlg.scrollTop = 0;
};
for (const d of [dlg, app, $('#menu')]) d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-shut],#mnav a')) d.close(); });

/* ---------- الشهادات ---------- */
{
  const C = S.credentials, icon = { 'مؤهل': 'cap', 'شهادة': 'award', 'دورة': 'book', 'إنجاز': 'sparkles' }; let cur = 0;
  $('#cnote').hidden = !C.some(c => c.sample);
  $('#pick').innerHTML = C.map((c, i) => `<button data-i="${i}">${ico(icon[c.type] || 'award')}<b>${esc(c.title)}</b><small>${esc(c.type)}</small></button>`).join('');
  const petals = Array.from({ length: 12 }, (_, k) => `<circle cx="50" cy="14" r="10" transform="rotate(${k * 30} 50 50)"/>`).join('');
  $('#stack').innerHTML = C.map(c => `<article class="cert"><div><div class="top"><span>${esc(c.type)}</span>${c.sample ? '<span class="tag">نموذج</span>' : ''}</div><h3>${esc(c.title)}</h3><p>${esc(c.by)}</p><p>${esc(c.year)}</p><svg class="seal" viewBox="0 0 100 100" aria-hidden="true"><g fill="#ffd84f">${petals}<circle cx="50" cy="50" r="38"/></g><circle cx="50" cy="50" r="27" fill="#4b32f0"/><path d="m39 51 8 8 15-17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></div></article>`).join('');
  const cards = [...$('#stack').children], btns = [...$('#pick').children];
  const show = i => { cur = i; cards.forEach((c, k) => { const p = (k - i + C.length) % C.length; c.style.setProperty('--p', p); c.style.opacity = p > 3 ? 0 : 1; c.setAttribute('aria-hidden', p !== 0); }); btns.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
  show(0);
  $('#pick').onclick = e => { const b = e.target.closest('button'); if (b) show(+b.dataset.i); };
  $('#stack').onclick = () => show((cur + 1) % C.length);
}

/* ---------- المحتوى ---------- */
{
  $('#posts').innerHTML = S.posts.map(p => {
    const t = p.url ? 'a' : 'div';
    return `<li class="rv" data-t="${esc(p.type)}"><${t} class="post" ${p.url ? `href="${esc(p.url)}" target="_blank" rel="noopener"` : ''}><span class="k">${esc(p.type)}</span><h3>${esc(p.title)}</h3><span class="n">${p.sample ? `<span class="tag">${esc(p.note)}</span>` : esc(p.note)}</span>${p.url ? `<span class="round">${ico('upleft')}</span>` : ''}</${t}></li>`;
  }).join('');
  const T = ['الكل', ...new Set(S.posts.map(p => p.type))];
  $('#tabs').innerHTML = T.map((t, i) => `<button aria-pressed="${!i}">${esc(t)}</button>`).join('');
  $('#tabs').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    [...$('#tabs').children].forEach(x => x.setAttribute('aria-pressed', x === b));
    const run = () => $$('#posts li').forEach(l => l.hidden = b.textContent !== 'الكل' && l.dataset.t !== b.textContent);
    document.startViewTransition && !calm ? document.startViewTransition(run) : run();
  };
}

/* ---------- التواصل ---------- */
{
  const say = t => { const o = $('#toast'); o.textContent = t; o.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => o.classList.remove('on'), 2200); };
  const m = S.email;
  $('#ways').innerHTML = (m ? `<a class="btn icon" href="mailto:${esc(m)}" aria-label="أرسل لي رسالة بالبريد" title="أرسل لي رسالة">${ico('mail')}</a><button class="btn" id="copyMail">${ico('copy')}نسخ البريد</button>`
    : `<span class="btn" aria-disabled="true">${ico('mail')}البريد يُضاف قريبًا</span>`)
    + S.social.filter(s => s.url).map(s => `<a class="btn" href="${esc(s.url)}" target="_blank" rel="noopener">${ico('s-' + s.icon, 'f')}${esc(s.name)}</a>`).join('');
  $('#copyMail')?.addEventListener('click', () => navigator.clipboard.writeText(m).then(() => say('نُسخ البريد'), () => say('تعذّر النسخ، استخدم أيقونة البريد')));
}

/* ---------- المظهر والقائمة ---------- */
$('#theme').onclick = () => {
  const r = document.documentElement, t = r.dataset.theme === 'dark' ? 'light' : 'dark';
  const run = () => r.dataset.theme = t;
  document.startViewTransition && !calm ? document.startViewTransition(run) : run();
  try { localStorage.setItem('theme', t); } catch {}
};
const secs = $$('main>section');
$('#burger').onclick = () => $('#menu').showModal();
$('#mnav').innerHTML = secs.map((s, i) => `<a href="#${s.id}">${esc(s.querySelector('h2').textContent)}<small>الحصة ${ar(i + 1)}</small></a>`).join('');

/* ---------- شريط الحصص وتقدّم القراءة ---------- */
{
  const dock = $('#dock');
  dock.innerHTML = secs.map((s, i) => `<a href="#${s.id}" aria-label="${esc(s.dataset.period)}"><i>${ar(i + 1)}</i><span>${esc(s.dataset.period)}</span></a>`).join('');
  const as = [...dock.children]; let tick = 0;
  const upd = () => {
    tick = 0; const mid = innerHeight * .5, ps = secs.map(s => s.getBoundingClientRect());
    dock.classList.toggle('on', ps[0].top < innerHeight * .55);
    let a = 0; ps.forEach((r, i) => { if (r.top < mid) a = i; });
    if (scrollY + innerHeight > document.documentElement.scrollHeight - 60) a = secs.length - 1;
    as.forEach((x, i) => { i === a ? x.setAttribute('aria-current', 'true') : x.removeAttribute('aria-current'); });
    as[a].style.setProperty('--k', Math.min(1, Math.max(.04, (mid - ps[a].top) / ps[a].height)));
  };
  const ask = () => tick ||= requestAnimationFrame(upd);
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); upd();
}

/* ---------- الظهور التدريجي ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach(e => io.observe(e));
}
