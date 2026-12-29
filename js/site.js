{
  // One place to edit the menu. `c` is the colour that fills the screen, `t` the text on it.
  const root = document.documentElement.dataset.base || '';
  const items = [
    { id: 'profile', name: 'Profile', c: '#5b1a30', img: 'assets/img/expedicto.jpg', text: 'Developer, designer and systems person in Entebbe.' },
    { id: 'work', name: 'Work', c: '#123a4d', big: 'Tap it, print it, scan it', text: 'Apps I built, with demos you can play with.' },
    { id: 'experience', name: 'Experience', c: '#8c2f1d', big: 'Uganda Bureau of Statistics', text: 'Where I work now, and where I worked before.' },
    { id: 'notes', name: 'Notes', c: '#f0c46b', t: '#231318', big: 'Taking the ads off my TV', text: 'What I’m teaching myself, written down.' },
    { id: 'education', name: 'Education', c: '#24503f', big: 'Uganda Martyrs University, Nkozi', text: 'My degree, CCNA v7 and other certificates.' },
    { id: 'projects', name: 'Projects', c: '#43285c', img: 'assets/img/microfinance.webp', text: 'The full list, sorted by kind.' },
    { id: 'contact', name: 'Contact', c: '#f4ebee', t: '#3d0f1f', big: 'Say hello', text: 'Email, WhatsApp or a phone call.' },
  ];

  // True when the visitor's system asks for no animation (and ?motion isn't on).
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches && !document.documentElement.dataset.motion;

  const menu = document.createElement('dialog');
  menu.className = 'menu';
  menu.id = 'menu';
  menu.setAttribute('aria-label', 'Menu');
  menu.innerHTML = `
    <div class="menu-top"><span>Expedicto Walugembe</span><button class="close-btn" type="button">Close</button></div>
    <div class="menu-main">
      <nav aria-label="Main"><ol>${items.map((m, i) =>
        `<li style="--i:${i}"><a href="${root}#${m.id}">${m.name}</a></li>`).join('')}</ol></nav>
      <div class="peek" aria-hidden="true"><figure></figure><p></p></div>
    </div>
    <div class="menu-foot">
      <a href="mailto:wexpedicto.50@gmail.com">Email</a>
      <a href="https://wa.me/message/3OTMSYV3ACSAJ1">WhatsApp</a>
      <a href="https://github.com/Billy004">GitHub</a>
      <a href="https://www.linkedin.com/in/walugembe-expedicto-65a381216/">LinkedIn</a>
      <a href="https://x.com/billywalu">X</a>
    </div>`;
  document.body.append(menu);

  const openBtn = document.querySelector('.menu-btn');
  const links = [...menu.querySelectorAll('ol a')];
  const figure = menu.querySelector('figure');
  const caption = menu.querySelector('.peek p');
  let shown = -1;

  const show = i => {
    if (i === shown) return;
    shown = i;
    const m = items[i];
    menu.style.setProperty('--field', m.c);
    menu.style.setProperty('--on', m.t || '#fff');
    links.forEach((a, n) => a.classList.toggle('on', n === i));
    figure.innerHTML = m.img ? `<img src="${root}${m.img}" alt="">` : `<b>${m.big}</b>`;
    caption.textContent = m.text;
  };

  // The section being read, so the menu opens on it.
  const current = () => {
    let at = 0;
    items.forEach((m, i) => {
      const el = document.getElementById(m.id);
      if (el && el.getBoundingClientRect().top < innerHeight * .45) at = i;
    });
    return document.getElementById('profile') ? at : items.findIndex(m => m.id === 'notes');
  };

  const open = () => {
    if (menu.open) return;
    const i = current();
    show(i);
    links.forEach((a, n) => n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    document.body.classList.add('locked');
    openBtn.setAttribute('aria-expanded', 'true');
    menu.showModal();
    links[i].focus({ preventScroll: true });
  };
  const finish = () => {
    if (menu.open) menu.close();
    menu.classList.remove('closing');
    document.body.classList.remove('locked');
    openBtn.setAttribute('aria-expanded', 'false');
  };
  const close = () => {
    if (!menu.open || menu.classList.contains('closing')) return;
    if (still) return finish();
    menu.classList.add('closing');
    setTimeout(finish, 440);
  };
  menu.addEventListener('close', finish); // also covers the browser closing it itself
  menu.addEventListener('cancel', e => { e.preventDefault(); close(); });
  openBtn.addEventListener('click', open);
  menu.querySelector('.close-btn').addEventListener('click', close);

  links.forEach((a, i) => {
    a.addEventListener('pointerenter', () => show(i));
    a.addEventListener('focus', () => show(i));
    a.addEventListener('click', () => {
      document.body.classList.remove('locked'); // let the page scroll behind the closing menu
      close();
    });
  });
  addEventListener('keydown', e => {
    if (menu.open && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      const step = e.key === 'ArrowDown' ? 1 : -1;
      links[(shown + step + links.length) % links.length].focus();
    }
    const typing = e.target.closest?.('input, textarea, select, [contenteditable]');
    if (e.key.toLowerCase() === 'm' && !e.ctrlKey && !e.metaKey && !e.altKey && !typing) menu.open ? close() : open();
  });

  // Theme
  const themeBtn = document.querySelector('.theme-btn');
  themeBtn.addEventListener('click', () => {
    const el = document.documentElement;
    const now = el.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    el.dataset.theme = now === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', el.dataset.theme); } catch {}
  });

  // Things rise into place the first time they scroll into view.
  if (!still && 'IntersectionObserver' in window) {
    const seen = new IntersectionObserver(entries => {
      let n = 0;
      entries.filter(e => e.isIntersecting).forEach(e => {
        e.target.style.setProperty('--n', Math.min(n++, 5));
        e.target.classList.add('in');
        seen.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.head, .two > *, .case > *, .stage, .years, .job, .notes a, .more-notes, .proj, .gold h2, .brief, .gold .mail, .gold .row, .gold .links, .note-list li, article figure')
      .forEach(el => {
        if (el.getBoundingClientRect().top < innerHeight) return; // already on screen: leave it alone
        el.classList.add('rv');
        seen.observe(el);
      });
  }

  // The portrait leans a little towards the mouse, and the curtain the other way.
  const portrait = document.querySelector('.portrait');
  if (portrait && !still && matchMedia('(hover: hover)').matches) {
    document.querySelector('.hero').addEventListener('pointermove', e => {
      portrait.style.setProperty('--px', `${((e.clientX / innerWidth - .5) * 18).toFixed(1)}px`);
    });
  }

  // ---- The small demos in Work. Nothing here leaves the page. ----
  const $ = (el, s) => el.querySelector(s);
  const replay = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  const ugx = n => n.toLocaleString('en-US');

  const tap = $(document, '.tap');
  if (tap) {
    const card = $(tap, '.card'), face = $(tap, '.face'), note = $(tap, '.note'), left = $(tap, '.left');
    let trips = 3, points = 0, busy = false, timer;
    const paint = () => {
      left.innerHTML = `<b>${trips}</b> ${trips === 1 ? 'trip' : 'trips'} left`;
    };
    card.addEventListener('click', () => {
      if (busy) return;
      busy = true;
      clearTimeout(timer);
      card.classList.add('go-tap');
      setTimeout(() => {
        tap.classList.remove('yes', 'no');
        if (trips) {
          trips--; points++;
          tap.classList.add('yes');
          face.textContent = 'Board';
          note.textContent = `1 trip used, ${trips} left. Loyalty points: ${points}`;
          paint();
        } else {
          tap.classList.add('no');
          face.textContent = 'No trips';
          note.textContent = 'Load more at the station';
          trips = 3;
        }
        card.classList.remove('go-tap');
        busy = false;
        timer = setTimeout(() => {
          const loaded = tap.classList.contains('no');
          tap.classList.remove('yes', 'no');
          face.textContent = 'Ready';
          note.textContent = loaded ? 'Card loaded with 3 trips' : 'Waiting for a card';
          paint();
        }, 2600);
      }, still ? 0 : 380);
    });
  }

  const pos = $(document, '.pos');
  if (pos) {
    const sum = $(pos, '.sum b'), paper = $(pos, '.paper'), go = $(pos, '.go');
    let cart = new Map(), price = {};
    const total = () => [...cart].reduce((t, [n, q]) => t + q * price[n], 0);
    pos.querySelectorAll('.goods button').forEach(b => {
      price[b.dataset.name] = +b.dataset.price;
      b.addEventListener('click', () => {
        cart.set(b.dataset.name, Math.min(99, (cart.get(b.dataset.name) || 0) + 1));
        sum.textContent = ugx(total());
      });
    });
    go.addEventListener('click', () => {
      if (!cart.size) { sum.textContent = 'Add an item'; return; }
      $(paper, 'ul').innerHTML = [...cart].map(([n, q]) => `<li><span>${q} × ${n}</span><span>${ugx(q * price[n])}</span></li>`).join('');
      $(paper, 'p').lastElementChild.textContent = ugx(total());
      replay(paper, 'roll');
      replay(pos, 'printing');
      cart = new Map();
      sum.textContent = '0';
    });
  }

  const trail = $(document, '.trail');
  if (trail) {
    const svg = $(trail, 'svg'), say = $(trail, '.map-bar p'), again = $(trail, '.again'), add = $(trail, '.add');
    const spare = [[150, 60], [285, 66], [300, 225], [165, 262], [96, 170]];
    let pts = [];
    const draw = () => {
      // Order the corners round their middle, so the edge never crosses itself.
      const mx = pts.reduce((t, p) => t + p[0], 0) / pts.length, my = pts.reduce((t, p) => t + p[1], 0) / pts.length;
      const ring = [...pts].sort((a, b) => Math.atan2(a[1] - my, a[0] - mx) - Math.atan2(b[1] - my, b[0] - mx));
      $(svg, '.plot').setAttribute('points', ring.join(' '));
      $(svg, '.pins').innerHTML = pts.map(([x, y], i) => `<g><circle cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y}">${i + 1}</text></g>`).join('');
      again.hidden = !pts.length;
      add.disabled = pts.length >= 8;
      const area = Math.abs(ring.reduce((t, [x, y], i) => { const [a, b] = ring[(i + 1) % ring.length]; return t + x * b - a * y; }, 0)) / 2;
      say.textContent = !pts.length ? 'Tap the map to mark each corner of the farm.'
        : pts.length < 3 ? `${pts.length} of at least 3 corners marked.`
        : `${pts.length} corners. This pretend farm is about ${(area / 4047).toFixed(1)} acres.`;
    };
    const put = p => { if (pts.length < 8) { pts.push(p); draw(); } };
    svg.addEventListener('click', e => {
      const r = svg.getBoundingClientRect();
      put([Math.round((e.clientX - r.left) / r.width * 400), Math.round((e.clientY - r.top) / r.height * 300)]);
    });
    add.addEventListener('click', () => put(spare.find(s => !pts.some(p => Math.hypot(p[0] - s[0], p[1] - s[1]) < 30)) || [60 + Math.random() * 280, 50 + Math.random() * 200].map(Math.round)));
    again.addEventListener('click', () => { pts = []; draw(); add.focus({ preventScroll: true }); });
  }

  const desk = $(document, '.desk');
  if (desk) {
    const orb = $(desk, '.orb'), panel = $(desk, '.panel'), say = $(panel, 'p');
    let no = 1042;
    const toggle = on => { panel.hidden = !on; orb.setAttribute('aria-expanded', on); if (on) say.textContent = ''; };
    orb.addEventListener('click', () => toggle(panel.hidden));
    desk.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { toggle(false); orb.focus(); } });
    panel.addEventListener('submit', e => {
      e.preventDefault();
      say.textContent = `Ticket #${no++} opened: ${new FormData(panel).get('topic').toLowerCase()}.`;
    });
  }

  const send = $(document, '.send');
  if (send) {
    const stops = [...send.querySelectorAll('.route li')], say = $(send, '.sms p'), scan = $(send, '.scan');
    const texts = ['Your parcel has been registered.', 'Your parcel is on the way.', 'Your parcel has reached the station.', 'Your parcel has been delivered.'];
    let at = 0;
    scan.addEventListener('click', () => {
      at = (at + 1) % stops.length;
      send.style.setProperty('--at', at);
      stops.forEach((s, i) => s.classList.toggle('done', i <= at));
      replay(send, 'beep');
      say.textContent = texts[at];
      replay(say, 'new');
      scan.textContent = at === stops.length - 1 ? 'Send another' : 'Scan the parcel';
    });
  }

  // Prepaid meter. The check is real but simple: the last 4 digits are worked out from the first 16 and
  // a key, so any wrong digit is caught. Actual meters use proper encryption (the STS standard).
  const yaka = $(document, '.yaka');
  if (yaka) {
    const meter = $(yaka, '.meter'), msg = $(yaka, '.lcd strong'), typed = $(yaka, '.typed'), kwh = $(yaka, '.kwh');
    const acts = [...yaka.querySelectorAll('.acts button')], used = new Set();
    let digits = '', credit = 0, token = '';
    const group = s => s.replace(/(.{4})(?=.)/g, '$1 ');
    const seal = s => { let n = 4127; for (const d of s) n = (n * 31 + +d + 7) % 9973; return String(n).padStart(4, '0'); };
    const paint = () => { typed.textContent = group(digits.padEnd(20, '_')); };
    const buy = () => {
      const body = Array.from({ length: 16 }, () => Math.floor(Math.random() * 10)).join('');
      token = body + seal(body);
      $(yaka, '.token-text').textContent = group(token);
    };
    const refuse = text => { msg.textContent = text; replay(meter, 'bad'); };
    const enter = () => {
      if (digits.length < 20) return refuse(`${20 - digits.length} to go`);
      const body = digits.slice(0, 16);
      if (seal(body) !== digits.slice(16)) refuse('Rejected');
      else if (used.has(digits)) refuse('Already used');
      else {
        used.add(digits);
        const units = 5 + +digits[0];
        credit += units;
        msg.textContent = `Accepted +${units}`;
        kwh.textContent = credit.toFixed(1);
        $(yaka, '.relay').textContent = 'On';
        yaka.closest('.stage').classList.add('lit');
      }
      digits = '';
      paint();
    };
    const press = k => {
      if (k === 'ok') return enter();
      if (k === 'del') digits = digits.slice(0, -1);
      else if (digits.length < 20) digits += k;
      if (msg.textContent !== 'Enter token') msg.textContent = 'Enter token';
      paint();
    };
    const type = async s => {
      acts.forEach(b => { b.disabled = true; });
      meter.inert = true;
      digits = '';
      for (const d of s) {
        press(d);
        if (still) continue;
        const key = $(meter, `[data-k="${d}"]`);
        key.classList.add('down');
        await new Promise(r => setTimeout(r, 60));
        key.classList.remove('down');
      }
      enter();
      meter.inert = false;
      acts.forEach(b => { b.disabled = false; });
    };
    meter.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) press(b.dataset.k); });
    meter.addEventListener('keydown', e => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') { e.preventDefault(); press('del'); }
    });
    acts[0].addEventListener('click', () => type(token));
    acts[1].addEventListener('click', () => {
      const at = Math.floor(Math.random() * 20);
      type(token.slice(0, at) + (+token[at] + 1 + Math.floor(Math.random() * 9)) % 10 + token.slice(at + 1));
    });
    acts[2].addEventListener('click', buy);
    buy();
  }

  // The CSPro rule beside it, run for real
  const check = $(document, '.check');
  if (check) {
    const who = [...check.querySelectorAll('button')], age = $(check, 'input'), say = $(check, 'p');
    const run = () => {
      const bad = who[0].getAttribute('aria-pressed') === 'true' && +age.value < 12;
      $(check, 'output').textContent = age.value;
      say.classList.toggle('bad', bad);
      say.textContent = bad ? `Head is ${age.value}. Check the age.` : 'No problem. On to the next question.';
    };
    who.forEach(b => b.addEventListener('click', () => { who.forEach(x => x.setAttribute('aria-pressed', x === b)); run(); }));
    age.addEventListener('input', run);
    run();
  }

  const subnet = $(document, '.subnet');
  if (subnet) {
    const range = $(subnet, 'input');
    const cut = () => {
      const p = +range.value, nets = 2 ** (p - 24), size = 2 ** (32 - p);
      range.setAttribute('aria-valuetext', `slash ${p}`);
      $(subnet, '.cidr').textContent = `192.168.1.0/${p}`;
      $(subnet, '.blocks').innerHTML = '<i></i>'.repeat(nets);
      $(subnet, '.answer').textContent = `${nets} ${nets === 1 ? 'network' : 'networks'} with room for ${size - 2} devices${nets === 1 ? '' : ' each'}. Mask 255.255.255.${256 - size}.`;
    };
    range.addEventListener('input', cut);
    cut();
  }

  // Stickers can be picked up and moved. A plain click still follows the link.
  document.querySelectorAll('.stickers a').forEach(a => {
    let from = null, x = 0, y = 0, moved = false;
    a.addEventListener('dragstart', e => e.preventDefault());
    a.addEventListener('pointerdown', e => {
      if (e.button) return;
      const box = $(document, '.hero').getBoundingClientRect(), me = a.getBoundingClientRect();
      from = { px: e.clientX, py: e.clientY, x, y, l: box.left - me.left, r: box.right - me.right, t: box.top - me.top, b: box.bottom - me.bottom };
      moved = false;
    });
    a.addEventListener('pointermove', e => {
      if (!from) return;
      const dx = e.clientX - from.px, dy = e.clientY - from.py;
      if (!moved && Math.hypot(dx, dy) < 7) return;
      if (!moved) { moved = true; a.setPointerCapture(e.pointerId); a.classList.add('held'); }
      x = from.x + Math.max(from.l, Math.min(from.r, dx));
      y = from.y + Math.max(from.t, Math.min(from.b, dy));
      a.style.translate = `${x}px ${y}px`;
    });
    const drop = () => { from = null; a.classList.remove('held'); };
    a.addEventListener('pointerup', drop);
    a.addEventListener('pointercancel', drop);
    a.addEventListener('click', e => { if (moved) e.preventDefault(); moved = false; });
  });

  // Projects: filter by kind, search, or open one at random
  const projects = [...document.querySelectorAll('.proj')];
  if (projects.length) {
    const filters = [...document.querySelectorAll('.filters button')], search = $(document, '.find input'), found = $(document, '.found');
    let kind = 'all';
    const sift = () => {
      const q = search.value.trim().toLowerCase();
      let n = 0;
      projects.forEach(p => {
        p.hidden = (kind !== 'all' && p.dataset.kind !== kind) || !p.textContent.toLowerCase().includes(q);
        if (!p.hidden) n++;
      });
      filters.forEach(x => x.setAttribute('aria-pressed', x.dataset.kind === kind));
      found.textContent = !q ? '' : n ? `${n} found` : 'Nothing with that word. Try another, or All.';
    };
    filters.forEach(b => b.addEventListener('click', () => { kind = b.dataset.kind; sift(); }));
    search.addEventListener('input', sift);
    let last;
    $(document, '.lucky').addEventListener('click', () => {
      kind = 'all'; search.value = ''; sift();
      const rest = projects.filter(p => p !== last);
      if (last) last.open = false;
      last = rest[Math.floor(Math.random() * rest.length)];
      last.open = true;
      last.classList.add('in');
      replay(last, 'pick');
      last.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
      $(last, 'summary').focus({ preventScroll: true });
    });
  }

  // Contact: pick what you need and the email writes its first line
  const brief = $(document, '.brief');
  if (brief) {
    const picks = [...brief.querySelectorAll('button')], letter = $(brief, '.letter'), write = $(brief, '.write'), blank = letter.textContent;
    picks.forEach(b => b.addEventListener('click', () => {
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
      const w = picks.filter(x => x.getAttribute('aria-pressed') === 'true').map(x => x.dataset.what);
      const list = w.length > 1 ? `${w.slice(0, -1).join(', ')} and ${w.at(-1)}` : w[0];
      write.hidden = !w.length;
      letter.textContent = w.length ? `“Hi Expedicto, I need ${list}. Can we talk?”` : blank;
      if (w.length) write.href = `mailto:wexpedicto.50@gmail.com?subject=${encodeURIComponent(`I need ${list}`)}&body=${encodeURIComponent(`Hi Expedicto, I need ${list}. Can we talk?`)}`;
    }));
  }

  // Copy email
  const copy = document.querySelector('.copy');
  copy?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('wexpedicto.50@gmail.com'); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Copy failed'; }
    setTimeout(() => { copy.textContent = 'Copy email'; }, 1800);
  });
}
