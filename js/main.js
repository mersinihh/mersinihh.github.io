/* =========================================================
   Mersin İHH — Site etkileşimleri
   ========================================================= */

const CONFIG = {
  // WhatsApp hattı (ülke koduyla, boşluksuz). Formlar ve WhatsApp butonları buraya mesaj atar.
  whatsapp: '905449559033',
  whatsappChannel: 'https://whatsapp.com/channel/0029VbE01KvBA1ev6XtGsL3v',
  defaultCategory: 'kis',
  // Bağış türleri: açıklama metni + İHH resmi online bağış sayfası
  categories: {
    genel:    { label: 'Genel Bağış',  url: 'https://ihh.org.tr/bagis' },
    kis:      { label: 'Kış Yardımı',  url: 'https://ihh.org.tr/bagis/iyilik-soguk-gecirmez' },
    gazze:    { label: 'Gazze',        url: 'https://ihh.org.tr/bagis/filistin-gazze' },
    yetim:    { label: 'Yetim',        url: 'https://ihh.org.tr/bagis/yetim' },
    su:       { label: 'Su Kuyusu',    url: 'https://ihh.org.tr/bagis/sukuyusu' },
    kurban:   { label: 'Kurban',       url: 'https://ihh.org.tr/kurban' },
    gida:     { label: 'Gıda Kolisi',  url: 'https://ihh.org.tr/bagis/kumanya' },
    acil:     { label: 'Acil Yardım',  url: 'https://ihh.org.tr/bagis/acil-kriz-bolgeleri' },
    katarakt: { label: 'Katarakt',     url: 'https://ihh.org.tr/katarakt' },
    zekat:    { label: 'Zekât',        url: 'https://ihh.org.tr/zekat' },
  },
};

(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- WhatsApp ---------- */
  const waUrl = (text) => `https://wa.me/${CONFIG.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
  const openWA = (text) => {
    const url = waUrl(text);
    const w = window.open(url, '_blank');
    if (w) w.opener = null; else window.location.href = url;
  };
  $$('[data-wa]').forEach((a) => {
    a.href = waUrl(a.dataset.wa);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* ---------- Üst menü ---------- */
  const header = $('.site-header');
  const progress = $('.progress');
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      header.classList.toggle('scrolled', y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      ticking = false;
    });
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const toggle = $('.menu-toggle');
  const setMenu = (open) => {
    header.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    $('use', toggle).setAttribute('href', open ? '#i-x' : '#i-menu');
  };
  toggle.addEventListener('click', () => setMenu(!header.classList.contains('menu-open')));
  $$('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  window.matchMedia('(min-width: 1101px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

  const navLinks = new Map($$('#menu a').map((a) => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      navLinks.forEach((a) => a.classList.remove('active'));
      navLinks.get(en.target.id)?.classList.add('active');
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });

  /* ---------- Başlık: kelime kelime ---------- */
  $$('.split').forEach((el) => {
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            const inner = document.createElement('span');
            inner.textContent = part;
            inner.style.setProperty('--i', i++);
            w.appendChild(inner);
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el);
    el.classList.add('is-split');
  });

  /* ---------- Kayan şerit ---------- */
  const track = $('.ticker-track');
  if (track) [...track.children].forEach((c) => track.appendChild(c.cloneNode(true)));

  /* ---------- Sayaçlar ---------- */
  const fmt = (n) => Math.round(n).toLocaleString('tr-TR');
  const runCounter = (el) => {
    const target = Number(el.dataset.count);
    if (!target || reduceMotion) { el.textContent = fmt(target); return; }
    const dur = target > 10000 ? 2200 : 1400;
    let t0 = null;
    const tick = (t) => {
      if (t0 === null) t0 = t;
      const p = Math.min(1, Math.max(0, (t - t0) / dur));
      el.textContent = fmt(target * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* ---------- Kaydırınca beliren öğeler ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      $$('[data-count]', en.target).forEach(runCounter);
      revealIO.unobserve(en.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el) => {
    if (!reduceMotion) $$('[data-count]', el).forEach((c) => { c.textContent = '0'; });
    revealIO.observe(el);
  });

  /* ---------- Kartlarda ışık takibi ---------- */
  $$('.card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });

  /* ---------- Bildirim ---------- */
  const toastEl = $('.toast');
  let toastTimer;
  const toast = (msg) => {
    $('span', toastEl).textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
  };

  /* ---------- Bağış türü ---------- */
  let currentCat = CONFIG.defaultCategory;
  const setCat = (key) => {
    const cat = CONFIG.categories[key];
    if (!cat) return;
    currentCat = key;
    $$('.cat').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.cat === key)));
    $$('.js-desc').forEach((el) => { el.textContent = cat.label; });
    $$('.js-online-label').forEach((el) => { el.textContent = cat.label; });
    $$('.js-wa-label').forEach((el) => { el.textContent = `${cat.label} için yaz`; });
    $$('.js-online').forEach((a) => { a.href = cat.url; });
  };
  setCat(currentCat);
  $$('.cat').forEach((b) => b.addEventListener('click', () => setCat(b.dataset.cat)));
  $$('a[data-cat]').forEach((a) => a.addEventListener('click', () => setCat(a.dataset.cat)));

  const LINE = '━━━━━━━━━━━━━━━━';
  $$('[data-wa-donate]').forEach((btn) => btn.addEventListener('click', () => {
    const label = CONFIG.categories[currentCat].label;
    openWA([
      '💚 *MERSİN İHH • BAĞIŞ*',
      LINE,
      `Merhaba, *${label}* için bağışta bulunmak istiyorum. 🤲`,
      'Bilgi verebilir misiniz?',
      LINE,
      '_mersinihh web sitesinden gönderildi_',
    ].join('\n'));
  }));

  /* ---------- Kopyalama ---------- */
  const copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch { /* yok */ }
      ta.remove(); return ok;
    }
  };
  const copySources = {
    iban: () => [$('.iban').textContent.replace(/\s+/g, ''), 'IBAN kopyalandı'],
    name: () => [$('.acc-name').textContent.trim(), 'Alıcı adı kopyalandı'],
    desc: () => [`${CONFIG.categories[currentCat].label} - Mersin`, 'Açıklama kopyalandı'],
  };
  $$('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const [text, msg] = copySources[btn.dataset.copy]();
      if (!(await copyText(text))) { toast('Kopyalanamadı, lütfen elle seçin'); return; }
      btn.classList.add('done');
      $('span', btn).textContent = 'Kopyalandı';
      $('use', btn).setAttribute('href', '#i-check');
      toast(msg);
      setTimeout(() => {
        btn.classList.remove('done');
        $('span', btn).textContent = 'Kopyala';
        $('use', btn).setAttribute('href', '#i-copy');
      }, 2200);
    });
  });

  /* ---------- Sekmeler ---------- */
  const tabs = $$('.tab');
  const tabsBox = $('.tabs');
  const selectTab = (idx, focus = false) => {
    tabs.forEach((t, i) => {
      const on = i === idx;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    tabsBox.dataset.active = String(idx);
    if (focus) tabs[idx].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selectTab(i));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        selectTab((i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length, true);
      }
    });
  });
  const openHelpForm = () => { selectTab(1); document.getElementById('gonullu').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); };
  $$('a[href="#yardim-talebi"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); openHelpForm(); }));
  if (location.hash === '#yardim-talebi') openHelpForm();

  /* ---------- Formlar → WhatsApp ---------- */
  const normPhone = (raw) => {
    let d = String(raw).replace(/\D/g, '');
    if (d.startsWith('90') && d.length === 12) d = `0${d.slice(2)}`;
    else if (d.length === 10 && d.startsWith('5')) d = `0${d}`;
    if (d.length !== 11 || !d.startsWith('0')) return null;
    return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7, 9)} ${d.slice(9)}`;
  };
  $$('[data-phone]').forEach((inp) => inp.addEventListener('blur', () => {
    const p = normPhone(inp.value);
    if (p) inp.value = p;
  }));

  const val = (fd, k) => String(fd.get(k) || '').trim();
  const list = (fd, k) => fd.getAll(k).join(', ');
  const buildMessage = {
    gonullu: (fd) => [
      ['🌿', '*MERSİN İHH • GÖNÜLLÜ BAŞVURUSU*'],
      LINE,
      ['👤', 'Ad Soyad', val(fd, 'ad')],
      ['📞', 'Telefon', normPhone(val(fd, 'tel')) || val(fd, 'tel')],
      ['🎂', 'Yaş', val(fd, 'yas')],
      ['📍', 'İlçe', val(fd, 'ilce')],
      ['💚', 'İlgi alanları', list(fd, 'ilgi')],
      ['🗓️', 'Müsaitlik', list(fd, 'musait')],
      ['📝', 'Not', val(fd, 'not')],
    ],
    yardim: (fd) => [
      ['🤲', '*MERSİN İHH • YARDIM TALEBİ*'],
      LINE,
      ['👤', 'Ad Soyad', val(fd, 'ad')],
      ['📞', 'Telefon', normPhone(val(fd, 'tel')) || val(fd, 'tel')],
      ['📍', 'İlçe', val(fd, 'ilce')],
      ['🏘️', 'Mahalle', val(fd, 'mahalle')],
      ['🏠', 'Hanedeki kişi sayısı', val(fd, 'hane')],
      ['📦', 'İhtiyaç', list(fd, 'ihtiyac')],
      ['📝', 'Durum', val(fd, 'aciklama')],
    ],
  };
  const render = (rows) => [
    ...rows.map((r) => {
      if (typeof r === 'string') return r;
      if (r.length === 2) return `${r[0]} ${r[1]}`;
      return r[2] ? `${r[0]} *${r[1]}:* ${r[2]}` : null;
    }).filter(Boolean),
    LINE,
    '_mersinihh web sitesinden gönderildi_',
  ].join('\n');

  $$('.wa-form').forEach((form) => {
    const status = $('.form-status', form);
    const consent = $('.consent', form);
    const setStatus = (msg, warn = false) => { status.textContent = msg; status.classList.toggle('warn', warn); };

    form.addEventListener('input', (e) => {
      if (e.target.classList.contains('invalid') && e.target.value.trim()) e.target.classList.remove('invalid');
      if (e.target.name === 'kvkk' && e.target.checked) consent.classList.remove('invalid');
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let firstBad = null;
      let reason = '';
      $$('[required]', form).forEach((inp) => {
        let bad = inp.type === 'checkbox' ? !inp.checked : !inp.value.trim();
        if (!bad && inp.hasAttribute('data-phone') && !normPhone(inp.value)) bad = true;
        if (inp.type === 'checkbox') consent.classList.toggle('invalid', bad);
        else inp.classList.toggle('invalid', bad);
        if (bad && !firstBad) {
          firstBad = inp;
          reason = inp.type === 'checkbox' ? 'Devam etmek için onay kutusunu işaretle.'
            : inp.hasAttribute('data-phone') && inp.value.trim() ? 'Telefon numarasını 05XX XXX XX XX şeklinde yaz.'
            : 'Lütfen işaretli alanları doldur.';
        }
      });
      if (firstBad) { setStatus(reason, true); firstBad.focus(); return; }

      openWA(render(buildMessage[form.dataset.kind](new FormData(form))));
      setStatus('WhatsApp açıldı. Mesajı göndermeyi unutma, teşekkürler! 💚');
      form.reset();
    });
  });

  /* ---------- Instagram gönderileri (yaklaşınca yüklenir) ---------- */
  const feed = $('#sahadan');
  if (feed && 'IntersectionObserver' in window) {
    const feedIO = new IntersectionObserver((entries) => {
      if (!entries.some((en) => en.isIntersecting)) return;
      feedIO.disconnect();
      if (window.instgrm) { window.instgrm.Embeds.process(); return; }
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.instagram.com/embed.js';
      s.onload = () => window.instgrm && window.instgrm.Embeds.process();
      document.body.appendChild(s);
    }, { rootMargin: '600px 0px' });
    feedIO.observe(feed);
  }

  /* ---------- Yıl ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Küre ---------- */
  const canvas = $('#globe');
  if (canvas && canvas.getContext) initGlobe(canvas, reduceMotion);
})();

/* =========================================================
   Mersin'den dünyaya yardım köprüleri — gerçek kıtalarla noktalı küre
   ========================================================= */
function initGlobe(canvas, reduceMotion) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const wrap = canvas.parentElement;

  const DEG = Math.PI / 180, TAU = Math.PI * 2;
  const GOLD = '#ecc96a';
  const VIEW = { lon: 50, lat: 24, sway: 10 };
  const ORIGIN = { lat: 36.8, lon: 34.63 };
  const TARGETS = [
    { name: 'Gazze', lat: 31.5, lon: 34.47, align: 'right', dx: -9 },
    { name: 'Suriye', lat: 35.0, lon: 39.8, align: 'left', dx: 9 },
    { name: 'Bosna', lat: 43.86, lon: 18.41, align: 'right', dx: -9 },
    { name: 'Sudan', lat: 15.5, lon: 32.56, align: 'right', dx: -9 },
    { name: 'Yemen', lat: 15.37, lon: 44.19, align: 'left', dx: 9 },
    { name: 'Somali', lat: 2.05, lon: 45.32, align: 'left', dx: 9 },
    { name: 'Afganistan', lat: 34.53, lon: 69.17, align: 'left', dx: 9 },
    { name: 'Arakan', lat: 20.15, lon: 92.9, align: 'left', dx: 9 },
  ];

  const vec = (lat, lon) => {
    const p = lat * DEG, l = lon * DEG;
    return [Math.cos(p) * Math.sin(l), Math.sin(p), Math.cos(p) * Math.cos(l)];
  };
  const origin = vec(ORIGIN.lat, ORIGIN.lon);
  const nearCos = Math.cos(4.5 * DEG);

  const arcs = TARGETS.map((t, i) => {
    const end = vec(t.lat, t.lon);
    const d = Math.acos(Math.min(1, Math.max(-1, origin[0] * end[0] + origin[1] * end[1] + origin[2] * end[2])));
    const lift = 0.05 + d * 0.28, n = 48, s = Math.sin(d), pts = [];
    for (let k = 0; k <= n; k++) {
      const u = k / n, k1 = Math.sin((1 - u) * d) / s, k2 = Math.sin(u * d) / s, h = 1 + lift * Math.sin(Math.PI * u);
      pts.push([(origin[0] * k1 + end[0] * k2) * h, (origin[1] * k1 + end[1] * k2) * h, (origin[2] * k1 + end[2] * k2) * h]);
    }
    return { ...t, end, pts, offset: (i * 0.37) % 1 };
  });

  /* Kıta verisi: world-atlas (Natural Earth, kamu malı) */
  let isLand = null;
  const loadLand = async () => {
    const urls = [
      'https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-110m.json',
      'https://unpkg.com/world-atlas@2.0.2/land-110m.json',
    ];
    for (const u of urls) {
      try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 6000);
        const r = await fetch(u, { signal: ctl.signal });
        clearTimeout(timer);
        if (r.ok) return await r.json();
      } catch { /* sonraki kaynağı dene */ }
    }
    return null;
  };
  const buildMask = (topo) => {
    const MW = 1440, MH = 720;
    const c = document.createElement('canvas');
    c.width = MW; c.height = MH;
    const g = c.getContext('2d', { willReadFrequently: true });
    const tf = topo.transform;
    const arcsAbs = topo.arcs.map((a) => {
      let x = 0, y = 0;
      return a.map((p) => {
        if (!tf) return p;
        x += p[0]; y += p[1];
        return [x * tf.scale[0] + tf.translate[0], y * tf.scale[1] + tf.translate[1]];
      });
    });
    const ring = (idx) => {
      const pts = [];
      idx.forEach((i) => {
        let a = i < 0 ? arcsAbs[~i].slice().reverse() : arcsAbs[i];
        if (pts.length) a = a.slice(1);
        pts.push(...a);
      });
      return pts;
    };
    const polys = [];
    const walk = (geo) => {
      if (geo.type === 'GeometryCollection') geo.geometries.forEach(walk);
      else if (geo.type === 'Polygon') polys.push(geo.arcs);
      else if (geo.type === 'MultiPolygon') geo.arcs.forEach((p) => polys.push(p));
    };
    walk(topo.objects.land);
    // 180. meridyeni aşan halkalar (ör. Rusya) kesintisiz hâle getirilip ±360° kaydırılarak da çizilir
    const unwrap = (pts) => {
      const out = [];
      let prev = null, shift = 0;
      pts.forEach(([lon, lat]) => {
        let L = lon + shift;
        if (prev !== null) {
          if (L - prev > 180) { shift -= 360; L -= 360; } else if (prev - L > 180) { shift += 360; L += 360; }
        }
        out.push([L, lat]);
        prev = L;
      });
      return out;
    };
    g.fillStyle = '#000';
    polys.forEach((poly) => {
      g.beginPath();
      poly.forEach((r) => {
        const pts = unwrap(ring(r));
        [-360, 0, 360].forEach((off) => {
          pts.forEach(([lon, lat], k) => {
            const x = (lon + off + 180) / 360 * MW, y = (90 - lat) / 180 * MH;
            if (k) g.lineTo(x, y); else g.moveTo(x, y);
          });
          g.closePath();
        });
      });
      g.fill('evenodd');
    });
    const data = g.getImageData(0, 0, MW, MH).data;
    return (lat, lon) => {
      const x = Math.min(MW - 1, Math.max(0, Math.floor((lon + 180) / 360 * MW)));
      const y = Math.min(MH - 1, Math.max(0, Math.floor((90 - lat) / 180 * MH)));
      return data[(y * MW + x) * 4 + 3] > 120;
    };
  };

  let dots = [], step = 0;
  const makeDots = () => {
    const out = [];
    if (isLand) {
      for (let lat = -56; lat <= 78; lat += step) {
        const n = Math.max(1, Math.round(360 * Math.cos(lat * DEG) / step));
        for (let i = 0; i < n; i++) {
          const lon = -180 + (i + (Math.round(lat / step) % 2) * 0.5) * 360 / n;
          if (!isLand(lat, lon)) continue;
          const v = vec(lat, lon);
          v.push(v[0] * origin[0] + v[1] * origin[1] + v[2] * origin[2] > nearCos ? 1 : 0);
          out.push(v);
        }
      }
    } else {
      const N = 900, g = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) {
        const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = g * i;
        out.push([Math.cos(th) * r, y, Math.sin(th) * r, 0]);
      }
    }
    dots = out;
  };

  const rotator = (lonDeg, latDeg) => {
    const a = -lonDeg * DEG, b = latDeg * DEG;
    const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    return (v) => {
      const x = v[0] * ca + v[2] * sa, z1 = v[2] * ca - v[0] * sa;
      return [x, v[1] * cb - z1 * sb, v[1] * sb + z1 * cb];
    };
  };

  let W = 0, H = 0, R = 0, cx = 0, cy = 0, dotR = 1;
  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    if (!W || !H) return;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    R = Math.min(W, H) * 0.44;
    cx = W / 2; cy = H / 2;
    const s = W < 420 ? 2.1 : 1.55;
    if (s !== step) { step = s; makeDots(); }
    dotR = Math.max(0.75, step * DEG * R * 0.26);
  };

  const visible = (p) => p[2] > 0 || p[0] * p[0] + p[1] * p[1] > 1;
  const sx = (p) => cx + p[0] * R;
  const sy = (p) => cy - p[1] * R;
  const strokeRange = (pts, from, to) => {
    const n = pts.length - 1;
    const i0 = Math.max(0, Math.floor(from * n)), i1 = Math.min(n, Math.ceil(to * n));
    ctx.beginPath();
    let pen = false;
    for (let i = i0; i <= i1; i++) {
      const p = pts[i];
      if (!visible(p)) { pen = false; continue; }
      if (pen) ctx.lineTo(sx(p), sy(p)); else { ctx.moveTo(sx(p), sy(p)); pen = true; }
    }
    ctx.stroke();
  };

  // Sürükleme durumu
  let offLon = 0, offLat = 0, velLon = 0, velLat = 0, dragging = false, lastX = 0, lastY = 0, lastT = 0;
  const CYCLE = 3.4, TAIL = 0.32, BUCKETS = 6;

  const draw = (time) => {
    if (!W || !dots.length) return;
    const t = time / 1000;

    if (!dragging && !reduceMotion) {
      offLon += velLon; offLat += velLat;
      velLon *= 0.94; velLat *= 0.9;
      if (Math.abs(velLon) < 0.03) offLon *= 0.985;
      if (Math.abs(velLat) < 0.03) offLat *= 0.97;
    }
    offLon = ((offLon + 540) % 360) - 180;
    offLat = Math.max(-35, Math.min(35, offLat));
    const sway = reduceMotion ? 0 : Math.sin(t * 0.16) * VIEW.sway;
    const rot = rotator(VIEW.lon + sway + offLon, VIEW.lat + offLat);

    ctx.clearRect(0, 0, W, H);
    ctx.globalAlpha = 1;

    // Atmosfer ve kenar ışığı
    const g = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.05, cx, cy, R * 1.14);
    g.addColorStop(0, 'rgba(60,190,130,0.22)');
    g.addColorStop(0.78, 'rgba(20,110,75,0.07)');
    g.addColorStop(1, 'rgba(20,110,75,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.14, 0, TAU); ctx.fill();
    const rim = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
    rim.addColorStop(0, 'rgba(255,255,255,0.28)');
    rim.addColorStop(0.5, 'rgba(255,255,255,0.06)');
    rim.addColorStop(1, 'rgba(255,255,255,0.02)');
    ctx.strokeStyle = rim; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();

    // Kara noktaları (derinliğe göre gruplanıp tek seferde çizilir)
    const paths = Array.from({ length: BUCKETS }, () => new Path2D());
    const near = new Path2D();
    for (const d of dots) {
      const p = rot(d);
      const z = p[2];
      if (z <= 0.02) continue;
      const x = cx + p[0] * R, y = cy - p[1] * R, r = dotR * (0.55 + 0.55 * z);
      const path = d[3] ? near : paths[Math.min(BUCKETS - 1, (z * BUCKETS) | 0)];
      path.moveTo(x + r, y);
      path.arc(x, y, r, 0, TAU);
    }
    ctx.fillStyle = '#d4f0e0';
    for (let b = 0; b < BUCKETS; b++) {
      ctx.globalAlpha = 0.1 + 0.72 * Math.pow((b + 0.5) / BUCKETS, 1.3);
      ctx.fill(paths[b]);
    }
    ctx.fillStyle = GOLD; ctx.globalAlpha = 0.9;
    ctx.fill(near);

    // Yaylar
    ctx.lineCap = 'round';
    ctx.textBaseline = 'middle';
    ctx.font = `500 ${W < 420 ? 11 : 12}px Inter, system-ui, sans-serif`;
    for (const a of arcs) {
      const proj = a.pts.map(rot);
      ctx.strokeStyle = GOLD;
      ctx.globalAlpha = reduceMotion ? 0.75 : 0.24;
      ctx.lineWidth = 1.2;
      strokeRange(proj, 0, 1);

      const ph = reduceMotion ? 1 : (((t / CYCLE) + a.offset) % 1) * (1 + TAIL);
      const head = Math.min(ph, 1), tail = Math.max(0, ph - TAIL);
      if (!reduceMotion && head > tail) {
        const seg = 6;
        for (let k = 0; k < seg; k++) {
          const f0 = tail + (head - tail) * (k / seg), f1 = tail + (head - tail) * ((k + 1) / seg);
          ctx.globalAlpha = 0.15 + 0.85 * ((k + 1) / seg);
          ctx.lineWidth = 1.2 + 1.3 * ((k + 1) / seg);
          strokeRange(proj, f0, f1);
        }
        if (ph < 1) {
          const hp = proj[Math.round(head * (proj.length - 1))];
          if (visible(hp)) {
            ctx.fillStyle = GOLD;
            ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(sx(hp), sy(hp), 6, 0, TAU); ctx.fill();
            ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(sx(hp), sy(hp), 2.2, 0, TAU); ctx.fill();
          }
        }
      }

      const e = rot(a.end);
      if (e[2] > 0) {
        const x = sx(e), y = sy(e), fade = Math.min(1, e[2] * 3);
        if (!reduceMotion && ph >= 1) {
          const k = (ph - 1) / TAIL;
          ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5;
          ctx.globalAlpha = (1 - k) * 0.7 * fade;
          ctx.beginPath(); ctx.arc(x, y, 3 + k * 13, 0, TAU); ctx.stroke();
        }
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.95 * fade;
        ctx.beginPath(); ctx.arc(x, y, 2.6, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.85 * fade;
        ctx.textAlign = a.align;
        ctx.fillText(a.name, x + a.dx, y);
      }
    }

    // Mersin
    const m = rot(origin);
    if (m[2] > 0) {
      const mx = sx(m), my = sy(m);
      const pulse = reduceMotion ? 0.4 : (t % 2.2) / 2.2;
      ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
      ctx.globalAlpha = (1 - pulse) * 0.75;
      ctx.beginPath(); ctx.arc(mx, my, 6 + pulse * 20, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = GOLD;
      ctx.beginPath(); ctx.arc(mx, my, 5.5, 0, TAU); ctx.fill();
      ctx.fillStyle = '#03251a';
      ctx.beginPath(); ctx.arc(mx, my, 2, 0, TAU); ctx.fill();

      ctx.font = '700 12.5px Inter, system-ui, sans-serif';
      const label = 'Mersin', tw = ctx.measureText(label).width;
      const bw = tw + 20, bh = 24, bx = mx + 4, by = my - 44;
      ctx.fillStyle = GOLD;
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 12); else ctx.rect(bx, by, bw, bh);
      ctx.fill();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(mx + 2, my - 8); ctx.lineTo(bx + 12, by + bh); ctx.stroke();
      ctx.fillStyle = '#03251a';
      ctx.textAlign = 'center';
      ctx.fillText(label, bx + bw / 2, by + bh / 2 + 0.5);
    }
    ctx.globalAlpha = 1;
  };

  // Döngü: yalnızca ekrandayken ve sekme açıkken
  let raf = 0, running = false, inView = true;
  const loop = (time) => { draw(time); if (running) raf = requestAnimationFrame(loop); };
  const start = () => { if (running || reduceMotion || !inView || document.hidden || !dots.length) return; running = true; raf = requestAnimationFrame(loop); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  // Sürükleyerek çevirme
  canvas.addEventListener('pointerdown', (e) => {
    dragging = true; lastX = e.clientX; lastY = e.clientY; lastT = performance.now(); velLon = velLat = 0;
    canvas.setPointerCapture?.(e.pointerId);
    canvas.classList.add('is-dragging');
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!dragging || !R) return;
    const now = performance.now(), k = 180 / (Math.PI * R);
    const dLon = -(e.clientX - lastX) * k, dLat = (e.clientY - lastY) * k;
    offLon += dLon; offLat += dLat;
    const dt = Math.max(1, now - lastT);
    velLon = dLon / dt * 16; velLat = dLat / dt * 16;
    lastX = e.clientX; lastY = e.clientY; lastT = now;
    if (!running) draw(now);
  });
  const endDrag = () => { dragging = false; canvas.classList.remove('is-dragging'); };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => canvas.addEventListener(ev, endDrag));

  const ready = () => {
    resize();
    draw(performance.now());
    wrap.classList.add('ready');
    start();
  };

  resize();
  new ResizeObserver(() => { resize(); draw(performance.now()); start(); }).observe(canvas);
  new IntersectionObserver(([en]) => { inView = en.isIntersecting; if (inView) start(); else stop(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => draw(performance.now()));

  loadLand().then((topo) => {
    if (topo) { try { isLand = buildMask(topo); } catch { isLand = null; } }
    step = 0; // yeniden üretim için
    ready();
  });
}
