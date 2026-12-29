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
    document.querySelectorAll('.head, .two > *, .case > *, .stage, .years, .job, .notes a, .more-notes, .proj, .gold h2, .gold .mail, .gold .row, .gold .links, .note-list li, article figure')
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

  // Project filters
  const filters = [...document.querySelectorAll('.filters button')];
  filters.forEach(b => b.addEventListener('click', () => {
    filters.forEach(x => x.setAttribute('aria-pressed', x === b));
    document.querySelectorAll('.proj').forEach(p => { p.hidden = b.dataset.kind !== 'all' && p.dataset.kind !== b.dataset.kind; });
  }));

  // Copy email
  const copy = document.querySelector('.copy');
  copy?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('wexpedicto.50@gmail.com'); copy.textContent = 'Copied'; }
    catch { copy.textContent = 'Copy failed'; }
    setTimeout(() => { copy.textContent = 'Copy email'; }, 1800);
  });
}
