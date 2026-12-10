const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Theme toggle
const root = document.documentElement;
if (localStorage.theme === 'light') root.dataset.theme = 'light';
document.getElementById('theme').onclick = () => {
  root.dataset.theme = root.dataset.theme === 'light' ? '' : 'light';
  localStorage.theme = root.dataset.theme;
};

// Intro: cinematic, then one click runs every node and enters the portfolio. (body/title kept for page sections)
const C = { trigger: 'var(--trigger)', ai: 'var(--ai)', action: 'var(--action)', ok: 'var(--ok)' };
const STEPS = [
  { t: 'trigger', icon: '⚡', label: 'Visitor', type: 'Trigger · On page visit', title: 'You just started a workflow',
    body: `<p>Hi! This portfolio runs like the automations I build. Every node is one step.</p><p>Click <b>Execute</b> to run this node and pass the data on to the next one.</p>`,
    run: 'Execute node ▶' },
  { t: 'ai', icon: '✦', label: 'Byron Ong', type: 'Agent · Who', title: 'AI Automation & Web Developer',
    body: `<p>I turn manual busywork into workflows that run themselves, and build the clean web pages that sit on top of them.</p>
      <div class="kv"><b>location</b>: Philippines<br><b>hours</b>: works US business hours<br><b>focus</b>: automation, AI agents, web</div>`,
    run: 'Execute node ▶' },
  { t: 'action', icon: '⚙', label: 'Toolbox', type: 'Action · Stack', title: 'Tools I connect',
    body: `<p>If it has an API or a webhook, I can usually wire it in.</p>
      <div class="chips"><span>n8n</span><span>Make</span><span>Apps Script</span><span>GoHighLevel</span><span>Slack</span><span>ClickUp</span><span>HubSpot</span><span>Google Workspace</span><span>Claude / Gemini</span><span>HTML / CSS / JS</span></div>`,
    run: 'Execute node ▶' },
  { t: 'action', icon: '📦', label: 'Results', type: 'Action · Proof', title: 'What the workflows deliver',
    body: `<div class="kv"><b>onboarding</b>: one form → fully set-up client in ~90s<br><b>lead intake</b>: clean, de-duplicated leads into HubSpot<br><b>tiktok agent</b>: AI content workflow, open source</div><p>The full run logs are inside.</p>`,
    run: 'Execute node ▶' },
  { t: 'ok', icon: '✓', label: 'Portfolio', type: 'Output · Done', title: 'Workflow complete',
    body: `<p>Every node ran successfully. Time to see the work up close.</p>`,
    run: 'Enter portfolio →' },
];
const intro = document.getElementById('intro');
const flow = document.getElementById('iflow'), hint = document.getElementById('hint'), runBtn = document.getElementById('runBtn');
const nodeEls = [], wireEls = [];

function buildFlow() {
  STEPS.forEach((s, i) => {
    if (i) { const w = document.createElement('div'); w.className = 'iwire'; w.innerHTML = '<i></i>'; flow.appendChild(w); wireEls.push(w); }
    const n = document.createElement('div');
    n.className = 'inode';
    n.style.setProperty('--c', C[s.t]);
    n.style.animationDelay = (i * 0.08) + 's';
    n.innerHTML = `<span class="big">${s.icon}</span>${s.label}<span class="st">idle</span>`;
    flow.appendChild(n);
    nodeEls.push(n);
  });
}
async function runAll() {
  runBtn.disabled = true;
  runBtn.textContent = 'Running…';
  for (let i = 0; i < nodeEls.length; i++) {
    const n = nodeEls[i], st = n.querySelector('.st');
    n.classList.add('running'); st.textContent = 'running';
    await sleep(reduce ? 0 : 320);
    n.classList.replace('running', 'ok'); st.textContent = '✓';
    if (wireEls[i]) { wireEls[i].classList.add('on'); await sleep(reduce ? 0 : 220); }
  }
  hint.textContent = 'deploying portfolio…';
  hint.style.opacity = 1;
  await sleep(reduce ? 0 : 450);
  start();
}
runBtn.onclick = runAll;

// Cinematic: particles assemble into the portrait, wires shoot out to tools, name types in
const TOOLS = [['Slack','action'],['Google Sheets','ok'],['ClickUp','ai'],['HubSpot','trigger'],['Claude / Gemini','ai'],['n8n · Make','action']];
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function typeInto(el, text, speed) { for (let i = 1; i <= text.length; i++) { el.textContent = text.slice(0, i); await sleep(speed); } }

function particles(img, rect) {
  return new Promise(res => {
    const cv = document.getElementById('pcv'), ctx = cv.getContext('2d');
    cv.width = innerWidth; cv.height = innerHeight;
    const N = 70, off = document.createElement('canvas');
    off.width = off.height = N;
    const o = off.getContext('2d');
    o.beginPath(); o.arc(N / 2, N / 2, N / 2, 0, 7); o.clip();
    o.drawImage(img, 0, 0, N, N);
    let data;
    try { data = o.getImageData(0, 0, N, N).data; } catch { return res(); } // file:// blocks pixel reads
    const s = rect.width / N, ps = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4;
      if (data[i + 3] < 128) continue;
      ps.push({ tx: rect.left + x * s, ty: rect.top + y * s, sx: Math.random() * cv.width, sy: Math.random() * cv.height,
        c: `rgb(${data[i] * .6},${data[i + 1] * .75 + 40},${data[i + 2] * .7 + 30})`, d: Math.random() * 500 });
    }
    const t0 = performance.now(), D = 1700;
    (function frame(now) {
      ctx.clearRect(0, 0, cv.width, cv.height);
      let done = true;
      for (const p of ps) {
        let k = Math.min(1, Math.max(0, (now - t0 - p.d) / D));
        if (k < 1) done = false;
        k = 1 - Math.pow(1 - k, 4);
        ctx.fillStyle = p.c;
        ctx.fillRect(p.sx + (p.tx - p.sx) * k, p.sy + (p.ty - p.sy) * k, s + .5, s + .5);
      }
      if (!done) requestAnimationFrame(frame);
      else { cv.style.transition = 'opacity .6s'; cv.style.opacity = 0; res(); }
    })(t0);
  });
}

async function cinematic() {
  const port = document.querySelector('.cport'), img = document.getElementById('cimg');
  if (!img.complete) await new Promise(r => (img.onload = img.onerror = r));
  if (!reduce) await particles(img, port.getBoundingClientRect());
  port.classList.add('on');
  await sleep(reduce ? 0 : 500);
  const orbit = document.getElementById('orbit'), svg = document.getElementById('osvg');
  const small = innerWidth < 640, rx = small ? 150 : 250, ry = small ? 120 : 105;
  TOOLS.forEach(([name, t], i) => {
    const a = (i / TOOLS.length) * Math.PI * 2 - Math.PI / 2 + Math.PI / TOOLS.length;
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    setTimeout(() => {
      for (const cls of ['draw', 'pk']) {
        const l = document.createElementNS(NS, 'line');
        l.setAttribute('x1', Math.cos(a) * 78); l.setAttribute('y1', Math.sin(a) * 78);
        l.setAttribute('x2', x); l.setAttribute('y2', y); l.setAttribute('class', cls);
        if (cls === 'pk') l.style.animationDelay = (Math.random() * 1.6) + 's';
        svg.appendChild(l);
      }
      const el = document.createElement('span');
      el.className = 'tool'; el.textContent = name; el.style.setProperty('--c', C[t]);
      el.style.left = x + 'px'; el.style.top = y + 'px';
      orbit.appendChild(el);
      setTimeout(() => el.classList.add('on'), 350);
    }, reduce ? 0 : i * 140);
  });
  await sleep(reduce ? 0 : 1100);
  await typeInto(document.getElementById('cName'), 'Byron Ong', reduce ? 0 : 70);
  await typeInto(document.getElementById('cRole'), 'AI Automation & Web Developer', reduce ? 0 : 30);
  await sleep(reduce ? 0 : 700);
  document.getElementById('cine').classList.add('docked');
  await sleep(reduce ? 0 : 500);
  buildFlow();
  runBtn.classList.add('show');
}
let started = false;
function start() {
  if (started) return;
  started = true;
  intro.classList.add('out');
  setTimeout(() => intro.remove(), 600);
  sessionStorage.introSeen = 1;
  document.body.classList.add('ready');
  typeRole();
  nodes.forEach(n => io.observe(n));
}
document.getElementById('skip').onclick = start;
addEventListener('keydown', e => { if (e.key === 'Escape') start(); if (e.key === 'Enter' && runBtn.classList.contains('show') && !runBtn.disabled) runAll(); });

// Typewriter for the role line
function typeRole() {
  const el = document.getElementById('typed'), text = 'AI Automation & Web Developer';
  if (reduce) { el.textContent = text; return; }
  let i = 0;
  const t = setInterval(() => { el.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(t); }, 45);
}

// Wire through each node's ports, filled as you scroll
const canvas = document.querySelector('.canvas');
const base = document.getElementById('wirePath');
const glow = document.getElementById('wireGlow');
const nodes = [...document.querySelectorAll('[data-node]')];
const NS = 'http://www.w3.org/2000/svg';
const packet = document.createElementNS(NS, 'circle');
packet.setAttribute('r', 4);
packet.setAttribute('class', 'packet');
document.querySelector('.wire').appendChild(packet);
let len = 1, filled = 0;

function buildWire() {
  const c = canvas.getBoundingClientRect();
  const pts = nodes.map(n => {
    const r = n.getBoundingClientRect();
    return { x: r.left + r.width / 2 - c.left, top: r.top - c.top, bottom: r.bottom - c.top };
  });
  let d = '';
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], my = (a.bottom + b.top) / 2;
    d += `M${a.x},${a.bottom} C${a.x},${my} ${b.x},${my} ${b.x},${b.top} `;
  }
  base.setAttribute('d', d);
  glow.setAttribute('d', d);
  len = glow.getTotalLength() || 1;
  glow.style.strokeDasharray = len;
  fill();
}

function fill() {
  const c = canvas.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight * 0.7 - c.top) / c.height) * 1.15);
  filled = len * p;
  glow.style.strokeDashoffset = len - filled;
}

// Data packet travels along the lit part of the wire
function tick(ts) {
  if (filled > 20) {
    const pt = glow.getPointAtLength((ts / 6) % filled);
    packet.setAttribute('cx', pt.x);
    packet.setAttribute('cy', pt.y);
    packet.style.opacity = 1;
  } else packet.style.opacity = 0;
  requestAnimationFrame(tick);
}

// Count-up numbers
function countUp(el) {
  const end = +el.dataset.count, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
  if (reduce || !end) return;
  const t0 = performance.now();
  const step = now => {
    const k = Math.min(1, Math.max(0, (now - t0) / 1200));
    el.textContent = pre + Math.round(end * (1 - Math.pow(1 - k, 3))) + suf;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// Execute nodes when they enter view: status, step chips in sequence, counters
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (!e.isIntersecting) return;
  const n = e.target;
  n.classList.add('done');
  n.querySelector('.status').textContent = 'executed ✓';
  n.querySelectorAll('.steps li').forEach((li, i) => setTimeout(() => li.classList.add('lit'), reduce ? 0 : 150 * i));
  n.querySelectorAll('[data-count]').forEach(countUp);
  io.unobserve(n);
}), { threshold: 0.3 });

addEventListener('scroll', fill, { passive: true });
addEventListener('resize', buildWire);
addEventListener('load', () => {
  buildWire();
  if (!reduce) requestAnimationFrame(tick);
  if (reduce || sessionStorage.introSeen || location.search.includes('skip')) start();
  else cinematic();
});


// ---------- Hero live demo ----------
const SC = {
  lead: [['Form', 'trigger', 'form submitted: jane@acme.co'], ['Clean', 'action', 'email + phone normalized'], ['Dedupe', 'action', 'no existing contact, create new'], ['AI score', 'ai', 'lead scored 82/100: hot'], ['HubSpot + Slack', 'ok', 'contact + deal created, #sales pinged']],
  refund: [['Message', 'trigger', 'customer: "item arrived broken"'], ['AI classify', 'ai', 'intent = refund, amount $72'], ['Rule', 'action', 'over $50, needs manager approval'], ['Slack', 'action', 'manager clicked Approve'], ['Reply + log', 'ok', 'refund reply sent, row logged']],
  client: [['Intake form', 'trigger', 'new client: "Acme Co"'], ['Slack', 'action', '#acme-co channel created'], ['Drive', 'action', 'folder cloned from template'], ['ClickUp', 'action', 'delivery plan with due dates'], ['AI strategy', 'ai', 'strategy PDF generated'], ['Done', 'ok', 'welcome email sent, tracker updated']],
};
const dnodes = document.getElementById('dnodes'), dlog = document.getElementById('dlog');
const demoBtns = [...document.querySelectorAll('.demo-btns button')];
demoBtns.forEach(b => b.onclick = async () => {
  demoBtns.forEach(x => { x.disabled = true; x.classList.toggle('on', x === b); });
  const steps = SC[b.dataset.sc];
  dnodes.innerHTML = steps.map(([n, t], i) => (i ? '<i class="dw"></i>' : '') + `<span class="dn" style="--c:${C[t]}">${n}</span>`).join('');
  const els = dnodes.querySelectorAll('.dn'), ws = dnodes.querySelectorAll('.dw');
  dlog.innerHTML = '';
  const t0 = performance.now();
  for (let i = 0; i < steps.length; i++) {
    els[i].classList.add('run');
    await sleep(reduce ? 0 : 450);
    els[i].classList.replace('run', 'ok');
    const sec = ((performance.now() - t0) / 1000).toFixed(1).padStart(4, '0');
    dlog.innerHTML += `<span class="g">✓</span> ${sec}s  ${steps[i][2]}\n`;
    if (ws[i]) { ws[i].classList.add('on'); await sleep(reduce ? 0 : 150); }
  }
  dlog.innerHTML += `<span class="o">●</span> done   ran ${steps.length} nodes, 0 errors`;
  demoBtns.forEach(x => x.disabled = false);
});

// ---------- Execution log replay ----------
document.querySelectorAll('details.log').forEach(d => {
  const pre = d.querySelector('pre'), lines = pre.innerHTML.split('\n');
  d.addEventListener('toggle', async () => {
    if (!d.open || d.dataset.played) return;
    d.dataset.played = 1;
    const chips = d.closest('.node').querySelectorAll('.steps li');
    chips.forEach(c => c.classList.remove('lit'));
    pre.innerHTML = '';
    for (let i = 0; i < lines.length; i++) {
      pre.innerHTML += (i ? '\n' : '') + lines[i];
      if (chips[i]) chips[i].classList.add('lit');
      await sleep(reduce ? 0 : 260);
    }
    chips.forEach(c => c.classList.add('lit'));
  });
});

// ---------- Live clock ----------
const clock = document.getElementById('clock');
function tickClock() {
  const f = tz => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: tz });
  const mine = f('Asia/Manila'), yours = f(undefined);
  clock.innerHTML = `<span class="g">●</span> ${mine} in Manila` + (mine === yours ? '' : ` · ${yours} for you`);
}
tickClock(); setInterval(tickClock, 30000);

// ---------- Lite YouTube ----------
document.getElementById('yt').onclick = e => {
  const b = e.currentTarget;
  b.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/Nf964LJOByA?autoplay=1" title="Byron Ong video resume" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  b.style.cursor = 'default';
};

// ---------- Minimap ----------
const mm = document.getElementById('minimap'), mmView = document.getElementById('mmView');
const typeColor = n => getComputedStyle(n.querySelector('.ico')).backgroundColor;
let mmItems = [];
function buildMinimap() {
  mm.querySelectorAll('.mm-n').forEach(x => x.remove());
  const H = document.documentElement.scrollHeight, k = mm.clientHeight / H, kw = mm.clientWidth / innerWidth;
  mmItems = nodes.map(n => {
    const r = n.getBoundingClientRect(), el = document.createElement('i');
    el.className = 'mm-n' + (n.classList.contains('done') ? ' done' : '');
    el.style.cssText = `top:${(r.top + scrollY) * k}px;height:${Math.max(3, r.height * k)}px;width:${Math.max(10, r.width * kw)}px;--c:${typeColor(n)}`;
    mm.appendChild(el);
    return [n, el];
  });
  mmSync();
}
function mmSync() {
  const k = mm.clientHeight / document.documentElement.scrollHeight;
  mmView.style.top = scrollY * k + 'px';
  mmView.style.height = innerHeight * k + 'px';
  mmItems.forEach(([n, el]) => el.classList.toggle('done', n.classList.contains('done')));
}
mm.onclick = e => {
  const r = mm.getBoundingClientRect(), H = document.documentElement.scrollHeight;
  scrollTo({ top: (e.clientY - r.top) / r.height * H - innerHeight / 2, behavior: 'smooth' });
};
addEventListener('scroll', mmSync, { passive: true });
addEventListener('resize', buildMinimap);
addEventListener('load', () => setTimeout(buildMinimap, 300));

// ---------- Webhook contact (Apps Script). Paste the Web App URL to go live; empty = email fallback ----------
const WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbyiOlRKMEP5xicIvxSXR3Ll6_oM21QqmBT0xHcefAOhoJcKBjjHqK3_3U4x9RULOkS8/exec';
document.getElementById('hookForm').onsubmit = async e => {
  e.preventDefault();
  const f = e.target, d = Object.fromEntries(new FormData(f)), btn = f.querySelector('button');
  let r = f.querySelector('.resp');
  if (!r) { r = document.createElement('p'); r.className = 'resp mono'; f.appendChild(r); }
  if (d.website) return; // bot filled the hidden field
  if (!WEBHOOK_URL) {
    const body = `${d.msg}\n\nFrom: ${d.name} (${d.email})`;
    location.href = `mailto:byronjohn.ong@gmail.com?subject=${encodeURIComponent('Project request from ' + d.name)}&body=${encodeURIComponent(body)}`;
    r.textContent = '200 OK · your email app is opening with the request ready to send';
    return;
  }
  btn.disabled = true; btn.textContent = 'Sending…';
  r.textContent = 'POST /hire-byron …';
  try {
    // text/plain avoids a CORS preflight, which Apps Script can't answer
    const res = await fetch(WEBHOOK_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(d) });
    const j = await res.json();
    if (!j.ok) throw new Error(j.error || 'failed');
    const lines = ['200 OK', '✓ Byron notified by email', '✓ confirmation email sent to you'];
    r.textContent = '';
    for (const l of lines) { r.textContent += (r.textContent ? '\n' : '') + l; await sleep(350); }
    f.reset(); btn.textContent = 'Sent ✓';
  } catch {
    r.textContent = 'Something failed. Please email byronjohn.ong@gmail.com directly.';
    btn.disabled = false; btn.textContent = 'Send request ▶';
  }
};
