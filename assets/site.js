/*  Site engine — reads the YAML files in /content and builds the pages.
    You should not need to edit this file to update the website.        */
{
const FILES = ['profile','research','publications','grants','experience','engagements','news'];
const PAGE = document.body.dataset.page || 'home';
const app = document.getElementById('app');

/* ---------- helpers ---------- */
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl = u => { u = String(u ?? '').trim().replace(/^\/(uploads\/)/, '$1'); return /^(https?:|mailto:|\/|\.\/|[\w-]+\/)/i.test(u) && !/^javascript:/i.test(u) ? u : ''; };
// tiny markdown: [text](link), **bold**, *italic*
const md = s => esc(s)
  .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => { const h = safeUrl(u.replace(/&amp;/g,'&')); return h ? `<a href="${esc(h)}">${t}</a>` : t; })
  .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  .replace(/(^|\W)\*([^*]+)\*/g, '$1<em>$2</em>');
const paras = s => String(s ?? '').trim().split(/\n\s*\n/).filter(Boolean).map(p => `<p>${md(p.trim())}</p>`).join('');
const list = v => Array.isArray(v) ? v.filter(x => x && typeof x === 'object') : [];
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const fmtDate = d => { const m = String(d ?? '').match(/^(\d{4})(?:-(\d{1,2}))?/); if (!m) return esc(d); return m[2] ? `${MONTHS[+m[2]-1] || ''} ${m[1]}` : m[1]; };
const dateKey = d => String(d ?? '');
const doiUrl = d => { d = String(d ?? '').trim(); return !d ? '' : /^https?:/i.test(d) ? d : 'https://doi.org/' + d.replace(/^doi:\s*/i,''); };
const initials = n => String(n || '').replace(/^(dr|prof)\.?\s+/i,'').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0,2).join('').toUpperCase();
const LINK_LABELS = {google_scholar:'Google Scholar', orcid:'ORCID', researchgate:'ResearchGate', github:'GitHub', linkedin:'LinkedIn', bluesky:'Bluesky', twitter:'X / Twitter', website:'Website'};
const linkPills = p => Object.entries(p.links || {}).filter(([,u]) => safeUrl(u))
  .map(([k,u]) => `<a href="${esc(safeUrl(u))}" rel="me noopener">${esc(LINK_LABELS[k] || k.replace(/_/g,' '))}</a>`).join('');

function toast(msg){ let t = document.querySelector('.toast'); if (!t){ t = document.createElement('div'); t.className='toast'; t.setAttribute('role','status'); document.body.append(t);} t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 1800); }

/* ---------- load content ---------- */
async function load(){
  if (window.SITE_DATA) return window.SITE_DATA;
  const out = {};
  await Promise.all(FILES.map(async f => {
    const r = await fetch(`content/${f}.yml`, {cache:'no-cache'});
    if (!r.ok) throw new Error(`Could not load content/${f}.yml (${r.status})`);
    try { out[f] = jsyaml.load(await r.text(), {schema: jsyaml.JSON_SCHEMA}); }
    catch (e) { throw new Error(`There is a formatting mistake in content/${f}.yml:\n${e.message}`); }
  }));
  return out;
}

/* ---------- hero picture: a generated sampling chart ---------- */
function rng(seed){ let s = seed >>> 0 || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
function hash(str){ let h = 2166136261; for (const c of String(str)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function drawMap(svg, seedText){
  const R = rng(hash(seedText)), S = 600, N = 72, cell = S / N;
  const blobs = Array.from({length: 9}, (_,k) => ({x: (k%3+.15+R()*.7)*S/3, y: (Math.floor(k/3)+.15+R()*.7)*S/3, a: (R()*.8+.4) * (R() < .35 ? -1 : 1), s: S*(.12+R()*.16)}));
  const f = (x,y) => blobs.reduce((v,b) => v + b.a * Math.exp(-((x-b.x)**2 + (y-b.y)**2) / (b.s*b.s)), 0) + Math.sin(x/90)*.06 + Math.cos(y/70)*.05;
  const g = []; let lo = Infinity, hi = -Infinity;
  for (let j = 0; j <= N; j++){ g[j] = []; for (let i = 0; i <= N; i++){ const v = f(i*cell, j*cell); g[j][i] = v; lo = Math.min(lo,v); hi = Math.max(hi,v);} }
  const LV = 13, levels = Array.from({length: LV}, (_,k) => lo + (hi-lo) * (k+1) / (LV+1));
  const lerp = (a,b,t,va,vb) => a + (b-a) * ((t-va)/(vb-va));
  let paths = '';
  levels.forEach((t,k) => {
    let d = '';
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++){
      const a = g[j][i], b = g[j][i+1], c = g[j+1][i+1], e = g[j+1][i];
      const idx = (a>t?8:0)|(b>t?4:0)|(c>t?2:0)|(e>t?1:0);
      if (idx === 0 || idx === 15) continue;
      const x = i*cell, y = j*cell;
      const T = [x + cell*((t-a)/(b-a)), y], Rr = [x+cell, y + cell*((t-b)/(c-b))], B = [x + cell*((t-e)/(c-e)), y+cell], L = [x, y + cell*((t-a)/(e-a))];
      const segs = {1:[L,B],2:[B,Rr],3:[L,Rr],4:[T,Rr],5:[L,T,B,Rr],6:[T,B],7:[L,T],8:[L,T],9:[T,B],10:[T,Rr,L,B],11:[T,Rr],12:[L,Rr],13:[B,Rr],14:[L,B]}[idx];
      for (let s = 0; s < segs.length; s += 2) d += `M${segs[s][0].toFixed(1)} ${segs[s][1].toFixed(1)}L${segs[s+1][0].toFixed(1)} ${segs[s+1][1].toFixed(1)}`;
    }
    const land = k >= LV - 3;
    paths += `<path d="${d}" fill="none" stroke="${land ? '#cdeee8' : '#8fd8cc'}" stroke-opacity="${land ? .7 : .2 + k*.04}" stroke-width="${land ? 1.3 : 1}" stroke-linecap="round"/>`;
  });
  // sampling sites in mid-depth water
  const mid = [levels[1], levels[LV-4]], sites = [];
  for (let tries = 0; sites.length < 11 && tries < 6000; tries++){
    const x = 50 + R()*(S-100), y = 50 + R()*(S-100), v = f(x,y);
    if (v > mid[0] && v < mid[1] && sites.every(p => Math.hypot(p.x-x, p.y-y) > 95)) sites.push({x,y});
  }
  let edges = '';
  sites.forEach((p,i) => sites.slice(i+1).forEach(q => {
    const d = Math.hypot(p.x-q.x, p.y-q.y);
    if (d < 230) edges += `<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${q.x.toFixed(1)}" y2="${q.y.toFixed(1)}" stroke="#ff8466" stroke-opacity="${(.15 + (230-d)/230*.6).toFixed(2)}" stroke-width="${(.6 + (230-d)/230*3.2).toFixed(2)}" stroke-linecap="round"/>`;
  }));
  const dots = sites.map((p,i) => `
    ${i % 3 === 0 ? `<circle class="site-pulse" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="none" stroke="#ff8466" style="animation-delay:${i*.4}s"/>` : ''}
    <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="9" fill="#ff8466" fill-opacity=".18"/>
    <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#ff8466" stroke="#0c3446" stroke-width="1.5"/>
    <text x="${(p.x + (p.x > S-80 ? -12 : 12)).toFixed(1)}" y="${(p.y + 4).toFixed(1)}" text-anchor="${p.x > S-80 ? 'end' : 'start'}" fill="#cfe3e4" font-size="12" font-family="Plex, sans-serif">${String(i+1).padStart(2,'0')}</text>`).join('');
  let grid = '';
  for (let k = 1; k < 4; k++){ const v = S*k/4; grid += `<line x1="${v}" y1="0" x2="${v}" y2="${S}"/><line x1="0" y1="${v}" x2="${S}" y2="${v}"/>`; }
  svg.setAttribute('viewBox', `0 0 ${S} ${S}`);
  svg.innerHTML = `<defs><radialGradient id="fade" cx=".5" cy=".5" r=".62"><stop offset=".78" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="m"><rect width="${S}" height="${S}" fill="url(#fade)"/></mask></defs>
    <g mask="url(#m)"><g stroke="#ffffff" stroke-opacity=".07" stroke-dasharray="2 6">${grid}</g>${paths}${edges}${dots}</g>`;
}

/* ---------- shared pieces ---------- */
function pubItem(p, me, showYear = true){
  const doi = doiUrl(p.doi), main = doi || safeUrl(p.pdf) || safeUrl(p.url);
  let authors = esc(p.authors);
  if (me) authors = authors.split(esc(me)).join(`<b>${esc(me)}</b>`);
  const type = String(p.type || 'article').toLowerCase();
  const TAG = {preprint:'Preprint', chapter:'Book chapter', thesis:'Thesis', report:'Report', popular:'Popular science'};
  const tools = [
    doi && `<a href="${esc(doi)}">DOI</a>`,
    safeUrl(p.pdf) && `<a href="${esc(safeUrl(p.pdf))}">PDF</a>`,
    safeUrl(p.code) && `<a href="${esc(safeUrl(p.code))}">Code</a>`,
    safeUrl(p.data) && `<a href="${esc(safeUrl(p.data))}">Data</a>`,
    ...list(p.press).filter(x => safeUrl(x.url)).map(x => `<a class="press" href="${esc(safeUrl(x.url))}">${esc(x.label || 'Press')}</a>`),
    p.abstract && `<button type="button" data-abs aria-expanded="false">Abstract</button>`,
    `<button type="button" data-cite>Copy citation</button>`
  ].filter(Boolean).join('');
  const cite = `${p.authors || ''} (${p.year || 'n.d.'}). ${String(p.title || '').replace(/\*/g,'')}. ${p.journal || ''}${p.details ? ', ' + p.details : ''}.${doi ? ' ' + doi : ''}`;
  return `<li class="pub${showYear ? '' : ' noyr'}" data-cite-text="${esc(cite)}">
    ${showYear ? `<div class="yr">${esc(p.year)}</div>` : ''}
    <div>
      <h3>${main ? `<a href="${esc(main)}">${md(p.title)}</a>` : md(p.title)}${type !== 'article' ? `<span class="tag">${esc(TAG[type] || type[0].toUpperCase() + type.slice(1))}</span>` : ''}</h3>
      <p class="au">${authors}</p>
      <p class="jr"><i>${esc(p.journal)}</i>${p.details ? ' ' + esc(p.details) : ''}</p>
      <div class="tools">${tools}</div>
      ${p.abstract ? `<div class="abs" hidden>${paras(p.abstract)}</div>` : ''}
    </div></li>`;
}
document.addEventListener('click', e => {
  const c = e.target.closest('[data-cite]');
  if (c){ const t = c.closest('.pub').dataset.citeText; navigator.clipboard?.writeText(t).then(() => toast('Citation copied'), () => toast('Could not copy — select the text instead')); }
  const a = e.target.closest('[data-abs]');
  if (a){ const box = a.closest('.pub').querySelector('.abs'); box.hidden = !box.hidden; a.setAttribute('aria-expanded', String(!box.hidden)); }
});

function chrome(p){
  const name = p.name || 'Researcher';
  document.title = PAGE === 'home' ? `${name} — ${p.title || 'Researcher'}` : `Publications — ${name}`;
  const md_ = document.querySelector('meta[name=description]'); if (md_ && p.tagline) md_.content = p.tagline;
  document.getElementById('brand').textContent = name;
  const f = document.getElementById('foot');
  f.innerHTML = `<span>© ${new Date().getFullYear()} ${esc(name)}</span><span>${p.affiliation ? esc(p.affiliation) : ''}</span>`;
  if (p.show_sample_notice) document.body.insertAdjacentHTML('afterbegin', `<div class="notice">Sample content — replace it in the <code>content</code> folder, then set <code>show_sample_notice: false</code> in profile.yml.</div>`);
}

/* ---------- home page ---------- */
function home(d){
  const p = d.profile || {}, me = p.author_name;
  const pubs = list(d.publications).sort((a,b) => (+b.year||0) - (+a.year||0));
  const featured = pubs.filter(x => x.featured === true || x.featured === 'true');
  const sel = (featured.length ? featured : pubs).slice(0, 4);
  const news = list(d.news).sort((a,b) => dateKey(b.date).localeCompare(dateKey(a.date))).slice(0, 5);
  const acts = list(d.engagements).sort((a,b) => dateKey(b.date).localeCompare(dateKey(a.date)));
  const exp = list(d.experience), grants = list(d.grants), themes = list(d.research), edu = list(p.education);
  const photo = safeUrl(p.photo);
  const slides = list(p.slideshow).filter(x => safeUrl(x.image) || safeUrl(x.video));
  const kindLabel = k => { k = String(k || ''); return k ? k[0].toUpperCase() + k.slice(1) : ''; };

  app.innerHTML = `
  <section class="hero" id="top"><div class="wrap">
    <div>
      <div class="who">${photo ? `<img class="avatar" src="${esc(photo)}" alt="Portrait of ${esc(p.name)}">` : `<div class="avatar" aria-hidden="true">${esc(initials(p.name))}</div>`}</div>
      <h1>${esc(p.name)}</h1>
      <p class="role">${esc(p.title)}${p.department ? ` · ${esc(p.department)}` : ''}</p>
      <p class="org">${p.affiliation_url ? `<a href="${esc(safeUrl(p.affiliation_url))}">${esc(p.affiliation)}</a>` : esc(p.affiliation)}${p.location ? ` · ${esc(p.location)}` : ''}</p>
      ${p.tagline ? `<p class="tagline">${esc(p.tagline)}</p>` : ''}
      <div class="actions">
        <a class="btn solid" href="#publications">Publications</a>
        ${p.email ? `<a class="btn" href="mailto:${esc(p.email)}">Email</a>` : ''}
        ${safeUrl(p.cv) ? `<a class="btn" href="${esc(safeUrl(p.cv))}">Download CV</a>` : ''}
        ${safeUrl(p.links?.google_scholar) ? `<a class="btn" href="${esc(safeUrl(p.links.google_scholar))}">Google Scholar</a>` : ''}
      </div>
    </div>
    ${slides.length ? `<figure class="slides" id="slides" aria-roledescription="carousel" aria-label="Photos from the field">
      ${slides.map((x,i) => safeUrl(x.video)
        ? `<video src="${esc(safeUrl(x.video))}" ${safeUrl(x.image) ? `poster="${esc(safeUrl(x.image))}"` : ''} muted playsinline preload="${i === 0 ? 'auto' : 'metadata'}" ${slides.length === 1 ? 'loop' : ''} aria-label="${esc(x.caption || 'Fieldwork video')}" class="${i === 0 ? 'on' : ''}"></video>`
        : `<img src="${esc(safeUrl(x.image))}" alt="${esc(x.caption || 'Fieldwork photo')}" class="${i === 0 ? 'on' : ''}" ${i ? 'loading="lazy"' : ''}>`).join('')}
      <figcaption id="slideCap">${esc(slides[0].caption || '')}</figcaption>
      ${slides.length > 1 ? `<div class="sctl"><button type="button" data-step="-1" aria-label="Previous photo">‹</button>
        <span class="dots">${slides.map((_,i) => `<button type="button" data-go="${i}" aria-label="Photo ${i+1}" ${i === 0 ? 'aria-current="true"' : ''}></button>`).join('')}</span>
        <button type="button" data-step="1" aria-label="Next photo">›</button></div>` : ''}
    </figure>` : `<figure class="map" style="margin:0"><svg id="map" role="img" aria-label="Decorative chart of depth contours with sampling sites linked by lines of gene flow"></svg></figure>`}
  </div></section>

  ${news.length ? `<section class="news" aria-label="Latest news"><div class="wrap"><ul>${news.slice(0,3).map(n => `<li><time>${fmtDate(n.date)}</time><span>${safeUrl(n.url) ? `<a href="${esc(safeUrl(n.url))}">${md(n.text)}</a>` : md(n.text)}</span></li>`).join('')}</ul></div></section>` : ''}

  <section class="band" id="about"><div class="wrap about">
    <div class="bio"><h2 style="margin-bottom:22px">About</h2>${paras(p.bio)}</div>
    <aside class="side">
      ${(p.interests || []).length ? `<section><h3>Research interests</h3><ul class="chips">${p.interests.map(i => `<li>${esc(i)}</li>`).join('')}</ul></section>` : ''}
      ${edu.length ? `<section><h3>Education</h3><ul class="edu">${edu.map(e => `<li><b>${esc(e.degree)}</b><span>${esc(e.institution)}${e.year ? `, ${esc(e.year)}` : ''}</span></li>`).join('')}</ul></section>` : ''}
      ${linkPills(p) ? `<section><h3>Profiles</h3><div class="links">${linkPills(p)}</div></section>` : ''}
    </aside>
  </div></section>

  ${safeUrl(p.banner) ? `<figure class="banner"><img src="${esc(safeUrl(p.banner))}" alt="${esc(p.banner_caption || 'Fieldwork')}" loading="lazy">${p.banner_caption ? `<figcaption>${esc(p.banner_caption)}</figcaption>` : ''}</figure>` : ''}

  ${themes.length ? `<section class="band alt" id="research"><div class="wrap">
    <div class="head"><h2>Research</h2></div>
    <div class="themes">${themes.map(t => `<article class="theme">
      ${safeUrl(t.image) ? `<img src="${esc(safeUrl(t.image))}" alt="" loading="lazy">` : ''}
      <div class="in">${t.status ? `<span class="status ${t.status === 'past' ? 'past' : ''}">${t.status === 'past' ? 'Past project' : 'Current project'}</span>` : ''}
      <h3>${esc(t.title)}</h3><p>${md(t.summary)}</p>
      ${(t.keywords || []).length ? `<div class="kw">${t.keywords.map(k => `<span>${esc(k)}</span>`).join('')}</div>` : ''}</div></article>`).join('')}</div>
  </div></section>` : ''}

  <section class="band" id="publications"><div class="wrap">
    <div class="head"><h2>Selected publications</h2><p>${pubs.length} publication${pubs.length === 1 ? '' : 's'} in total</p></div>
    <ul class="pubs">${sel.map(x => pubItem(x, me)).join('')}</ul>
    <p class="more"><a href="publications.html">See all publications →</a></p>
  </div></section>

  ${grants.length ? `<section class="band alt" id="funding"><div class="wrap">
    <div class="head"><h2>Funding &amp; awards</h2></div>
    <ul class="grants">${grants.map(g => `<li class="grant"><span class="k">${esc(kindLabel(g.kind))}${g.years ? ` · ${esc(g.years)}` : ''}</span>
      <h3>${safeUrl(g.url) ? `<a href="${esc(safeUrl(g.url))}">${esc(g.title)}</a>` : esc(g.title)}</h3>
      <p>${[g.funder, g.role, g.amount].filter(Boolean).map(esc).join(' · ')}</p></li>`).join('')}</ul>
  </div></section>` : ''}

  ${exp.length ? `<section class="band" id="experience"><div class="wrap">
    <div class="head"><h2>Experience</h2></div>
    <ol class="tl">${exp.map(x => `<li class="${/present|now|current/i.test(x.end) ? 'now' : ''}">
      <span class="when">${esc(x.start)}${x.end ? ` – ${esc(x.end)}` : ''}</span>
      <h3>${esc(x.role)}</h3>
      <p class="where">${safeUrl(x.url) ? `<a href="${esc(safeUrl(x.url))}">${esc(x.organisation)}</a>` : esc(x.organisation)}${x.place ? ` <span class="muted">· ${esc(x.place)}</span>` : ''}</p>
      ${x.description ? `<p class="d">${md(x.description)}</p>` : ''}</li>`).join('')}</ol>
  </div></section>` : ''}

  ${acts.length ? `<section class="band alt" id="activities"><div class="wrap">
    <div class="head"><h2>Talks, teaching &amp; engagement</h2></div>
    <ul class="acts">${acts.map((a,i) => `<li ${i >= 6 ? 'hidden data-extra' : ''}><time>${fmtDate(a.date)}</time><span class="k">${esc(kindLabel(a.kind))}</span>
      <div><span class="t">${safeUrl(a.url) ? `<a href="${esc(safeUrl(a.url))}">${md(a.title)}</a>` : md(a.title)}</span>${a.where ? `<span class="w">${esc(a.where)}</span>` : ''}</div></li>`).join('')}</ul>
    ${acts.length > 6 ? `<button class="linkbtn" id="allActs" type="button">Show all ${acts.length} →</button>` : ''}
  </div></section>` : ''}

  <section class="band contact" id="contact"><div class="wrap grid">
    <div><h2>Get in touch</h2><p style="margin-top:14px">Happy to hear about collaborations, student projects and speaking invitations.</p></div>
    <div>${p.email ? `<a class="mail" href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : ''}
      <p style="margin:10px 0 18px">${[p.department, p.affiliation, p.location].filter(Boolean).map(esc).join('<br>')}</p>
      <div class="links">${linkPills(p)}</div></div>
  </div></section>`;

  if (!slides.length) drawMap(document.getElementById('map'), p.name || 'site');
  const box = document.getElementById('slides');
  if (box){
    const media = [...box.querySelectorAll('img,video')], dots = [...box.querySelectorAll('[data-go]')], cap = document.getElementById('slideCap');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cur = 0, timer = null, hover = false;
    const vid = el => el.tagName === 'VIDEO';
    const schedule = () => {
      clearTimeout(timer);
      const el = media[cur];
      if (vid(el)){
        el.currentTime = 0;
        if (!still) el.play().catch(() => { if (media.length > 1) timer = setTimeout(() => go(cur + 1), 5500); });
        else el.controls = true;
      } else if (!still && !hover && media.length > 1) timer = setTimeout(() => go(cur + 1), 5500);
    };
    const go = n => {
      cur = (n + media.length) % media.length;
      media.forEach((m,i) => { m.classList.toggle('on', i === cur); if (vid(m) && i !== cur) m.pause(); });
      dots.forEach((d,i) => d.toggleAttribute('aria-current', i === cur));
      cap.textContent = slides[cur].caption || '';
      schedule();
    };
    media.forEach(m => { if (vid(m)) m.addEventListener('ended', () => { if (media.length > 1) go(cur + 1); }); });
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; b.dataset.go ? go(+b.dataset.go) : go(cur + +b.dataset.step); });
    box.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(cur - 1); if (e.key === 'ArrowRight') go(cur + 1); });
    box.addEventListener('mouseenter', () => { hover = true; if (!vid(media[cur])) clearTimeout(timer); });
    box.addEventListener('mouseleave', () => { hover = false; if (!vid(media[cur])) schedule(); });
    schedule();
  }
  document.getElementById('allActs')?.addEventListener('click', e => { document.querySelectorAll('[data-extra]').forEach(li => li.hidden = false); e.target.remove(); });

  // highlight the section in view in the top bar
  const links = [...document.querySelectorAll('.nav a[href^="#"]')];
  const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting){ links.forEach(l => l.toggleAttribute('aria-current', l.hash === '#' + en.target.id)); } }), {rootMargin: '-40% 0px -55% 0px'});
  links.forEach(l => { const s = document.querySelector(l.hash); if (s) io.observe(s); else l.remove(); });
}

/* ---------- publications page ---------- */
function pubsPage(d){
  const p = d.profile || {}, me = p.author_name;
  const pubs = list(d.publications).sort((a,b) => (+b.year||0) - (+a.year||0));
  const types = [...new Set(pubs.map(x => String(x.type || 'article').toLowerCase()))];
  const label = t => ({article:'Articles', preprint:'Preprints', chapter:'Book chapters', thesis:'Theses', report:'Reports', popular:'Popular science'}[t] || t[0].toUpperCase() + t.slice(1));
  app.innerHTML = `
    <section class="page-hero"><div class="wrap"><h1>Publications</h1><p>${pubs.length} publications${safeUrl(p.links?.google_scholar) ? ` · also on <a style="color:#fff" href="${esc(safeUrl(p.links.google_scholar))}">Google Scholar</a>` : ''}</p></div></section>
    <section class="band" style="padding-top:36px"><div class="wrap">
      <div class="filters">
        <label class="sr" for="q">Search publications</label>
        <input id="q" type="search" placeholder="Search by title, author, journal or year">
        ${types.length > 1 ? `<div class="seg" role="group" aria-label="Filter by type"><button type="button" data-t="" aria-pressed="true">All</button>${types.map(t => `<button type="button" data-t="${esc(t)}" aria-pressed="false">${esc(label(t))}</button>`).join('')}</div>` : ''}
      </div>
      <div id="list"></div>
    </div></section>`;
  let type = '';
  const q = document.getElementById('q'), out = document.getElementById('list');
  const render = () => {
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = pubs.filter(x => (!type || String(x.type || 'article').toLowerCase() === type) &&
      words.every(w => [x.title, x.authors, x.journal, x.year].join(' ').toLowerCase().includes(w)));
    if (!hits.length){ out.innerHTML = `<p class="empty">No publications match that search.</p>`; return; }
    const years = [...new Set(hits.map(x => x.year))];
    out.innerHTML = years.map(y => `<h2 class="year-h">${esc(y || 'Undated')}</h2><ul class="pubs">${hits.filter(x => x.year === y).map(x => pubItem(x, me, false)).join('')}</ul>`).join('');
  };
  q.addEventListener('input', render);
  document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => {
    type = b.dataset.t; document.querySelectorAll('.seg button').forEach(o => o.setAttribute('aria-pressed', String(o === b))); render();
  }));
  render();
}

load().then(d => { chrome(d.profile || {}); (PAGE === 'publications' ? pubsPage : home)(d); })
  .catch(err => {
    app.innerHTML = `<div class="err"><h2>Something went wrong</h2><p>${esc(err.message).replace(/\n/g,'<br>')}</p>
      <p class="muted">If you just edited a content file, check the line it mentions — usually a missing quote or wrong indentation. If you opened this file directly from your computer, use a web server instead (see README).</p></div>`;
    console.error(err);
  });
}
