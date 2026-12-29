const html = document.documentElement;
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kursor = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const batas = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// ===== Tema gelap/terang, menyebar melingkar dari tombolnya =====
const themeToggle = $('#themeToggle');

function pasangTema(theme) {
  html.setAttribute('data-theme', theme);
  themeToggle.innerHTML = theme === 'dark'
    ? '<i class="ri-sun-line"></i>'
    : '<i class="ri-moon-line"></i>';
}
pasangTema(html.getAttribute('data-theme') || 'light');

themeToggle.addEventListener('click', () => {
  const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', next); } catch { /* penyimpanan diblokir */ }

  if (tenang || !document.startViewTransition) return pasangTema(next);

  const r = themeToggle.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const jari = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  html.classList.add('ganti-tema');
  const t = document.startViewTransition(() => pasangTema(next));
  t.ready.then(() => {
    html.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${jari}px at ${x}px ${y}px)`] },
      { duration: 650, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', pseudoElement: '::view-transition-new(root)' }
    );
  }).catch(() => {});
  t.finished.finally(() => html.classList.remove('ganti-tema'));
});

// ===== Menu di HP =====
const hamburger = $('#hamburger');
const navMenu = $('.navbar__menu');
const navLinks = $$('.navbar__link');

navLinks.forEach((link, i) => link.style.setProperty('--i', i));

function aturMenu(buka) {
  hamburger.classList.toggle('active', buka);
  navMenu.classList.toggle('open', buka);
  hamburger.setAttribute('aria-expanded', String(buka));
}
hamburger.addEventListener('click', () => aturMenu(!navMenu.classList.contains('open')));
addEventListener('keydown', e => { if (e.key === 'Escape') aturMenu(false); });

// ===== Gulir halus ke bagian yang dipilih =====
$$('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const id = link.getAttribute('href');
    const target = $(id);
    if (!target) return;
    e.preventDefault();
    aturMenu(false);
    const behavior = tenang ? 'auto' : 'smooth';
    // Menu atas selalu menempel, jadi "Beranda" harus menggulir ke puncak halaman.
    if (id === '#home') scrollTo({ top: 0, behavior });
    else target.scrollIntoView({ behavior, block: 'start' });
  });
});

// ===== Jam di Lubuklinggau (WIB) =====
function updateClock() {
  $('#clock').textContent = new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    timeZone: 'Asia/Jakarta'
  }) + ' WIB';
}
updateClock();
setInterval(updateClock, 1000);

// ===== Menyiapkan elemen yang dianimasikan =====
function pecahKata(el) {
  const kata = el.textContent.trim().split(/\s+/);
  el.replaceChildren(...kata.flatMap((k, i) => {
    const luar = document.createElement('span');
    const dalam = document.createElement('span');
    luar.className = 'kata';
    dalam.textContent = k;
    dalam.style.setProperty('--i', i);
    luar.append(dalam);
    return i ? [' ', luar] : [luar];
  }));
  el.classList.add('teks');
}

function tandai(selector, jenis = '') {
  $$(selector).forEach(el => {
    el.classList.add('masuk');
    if (jenis) el.classList.add(`masuk--${jenis}`);
  });
}

$$('.hero h2, .hero__intro h3, .skills__desc h3, .showcase__header h3, .category__title h4, .career h3, .contact h2')
  .forEach(pecahKata);

tandai('.navbar__logo, .navbar__link, .navbar__actions, .hamburger', 'turun');
tandai('.hero__intro p, .hero__actions .btn');
tandai('.hero__socials a, .skills__stats i, .category__title i, .filter-btn, .contact .btn', 'muncul');
tandai('.skills__desc p, .skills__actions .btn, .showcase__header .btn, .category__desc, .contact h5, .contact p, .job, .award');
tandai('.skill__info', 'balik');
tandai('.project-card', 'kartu');

// Urutan jeda di dalam tiap kelompok.
['.hero__actions', '.hero__socials', '.skills__stats', '.skills__actions', '.filter-bar', '.category__projects', '.career__jobs', '.career__awards']
  .forEach(s => $$(s).forEach(k => $$(':scope > .masuk', k).forEach((el, i) => el.style.setProperty('--i', i))));

// ===== Angka yang menghitung naik =====
function hitungNaik(el) {
  const akhir = el.textContent.trim();
  if (!/^\d+(,\d+)?$/.test(akhir)) return;
  const nilai = parseFloat(akhir.replace(',', '.'));
  const desimal = (akhir.split(',')[1] || '').length;
  const mulai = performance.now(), lama = 1500;
  (function langkah(t) {
    const p = batas((t - mulai) / lama);
    const n = nilai * (1 - Math.pow(1 - p, 4));
    el.textContent = p < 1 ? n.toFixed(desimal).replace('.', ',') : akhir;
    if (p < 1) requestAnimationFrame(langkah);
  })(mulai);
}

// ===== Muncul saat digulir =====
const pengamat = new IntersectionObserver(entries => {
  entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    pengamat.unobserve(target);
    target.classList.add('tampil');
    if (tenang) return;
    if (target.matches('.skill__info')) hitungNaik($('h5', target));
    if (target.matches('.project-card')) gerakkan();
  });
}, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });

const pembuka = el => el.closest('.hero, .navbar');
$$('.teks, .masuk').filter(el => !pembuka(el)).forEach(el => pengamat.observe(el));

// ===== Pembuka: foto membesar di tengah layar, lalu terbang ke tempatnya =====
const foto = $('.hero__image');

function tampilkanPembuka(tunda) {
  const jeda = (el, ms) => el && el.style.setProperty('--tunda', `${ms}ms`);
  jeda($('.hero h2'), tunda);
  jeda($('.hero__intro h3'), tunda + 160);
  jeda($('.hero__intro p'), tunda + 420);
  $$('.hero__actions .btn').forEach(el => jeda(el, tunda + 520));
  $$('.hero__socials a').forEach(el => jeda(el, tunda + 640));
  $$('.navbar .masuk').forEach((el, i) => { el.style.setProperty('--i', 0); jeda(el, tunda + 120 + i * 45); });
  $$('.hero .teks, .hero .masuk, .navbar .masuk').forEach(el => el.classList.add('tampil'));
  setTimeout(() => penanda.classList.add('ada'), tunda + 260);
}

async function bukaHalaman() {
  const gambar = $('img', foto);
  // Tunggu fotonya siap, tetapi jangan menahan halaman kalau internet lambat.
  await Promise.race([gambar.decode().catch(() => {}), new Promise(r => setTimeout(r, 1200))]);

  if (tenang || scrollY > 80) {
    foto.classList.add('tampil');
    return tampilkanPembuka(0);
  }
  const r = foto.getBoundingClientRect();
  const besar = innerWidth > 768 ? 1.22 : 1;
  const dx = innerWidth / 2 - (r.left + r.width / 2);
  const dy = Math.min(innerHeight / 2, innerHeight - r.height / 2) - (r.top + r.height / 2);
  const tengah = `translate(${dx}px, ${dy}px)`;
  foto.classList.add('tampil');
  foto.animate([
    { transform: `${tengah} scale(${besar * 0.72})`, clipPath: 'inset(46% 46% 46% 46% round 10px)', easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    { transform: `${tengah} scale(${besar})`, clipPath: 'inset(0% 0% 0% 0% round 10px)', offset: 0.5, easing: 'cubic-bezier(0.76, 0, 0.18, 1)' },
    { transform: 'none', clipPath: 'inset(0% 0% 0% 0% round 10px)' }
  ], { duration: 1750 });
  gambar.animate([{ scale: '1.35' }, { scale: '1' }], { duration: 1750, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
  tampilkanPembuka(1150);
}
bukaHalaman();

// ===== Gambar proyek bergulir seperti situs aslinya =====
// Di HP mengikuti gulir halaman. Di laptop mengikuti kursor di atas gambarnya.
const navbar = $('.navbar');
const layar = $$('.project-card').map(kartu => {
  const bingkai = $('.project-card__image', kartu);
  return { kartu, bingkai, img: $('img', bingkai), kini: kursor && !tenang ? 1 : 0, tuju: 0, sentuh: null };
});
let berjalan = false;

function hitungTujuan() {
  const vh = innerHeight;
  const maks = document.body.scrollHeight - vh;
  navbar.style.setProperty('--gulir', maks > 0 ? batas(scrollY / maks) : 0);
  navbar.classList.toggle('navbar--scrolled', scrollY > 20);
  if (tenang) return;
  foto.style.setProperty('--foto', batas(scrollY / vh, 0, 1).toFixed(3));
  layar.forEach(l => {
    if (l.sentuh !== null) { l.tuju = l.sentuh; return; }
    if (kursor) {
      // data-awal: bagian gambar yang tampil saat diam, supaya judul situsnya terlihat.
      const jarak = l.img.offsetHeight - l.bingkai.clientHeight;
      const diam = jarak > 0 ? batas((l.img.dataset.awal || 0) * l.img.offsetHeight / jarak) : 0;
      l.tuju = l.kartu.classList.contains('tampil') ? diam : 1;
      return;
    }
    const r = l.bingkai.getBoundingClientRect();
    if (r.bottom < -200 || r.top > vh + 200) return;
    l.tuju = batas(1 - (r.top + r.height / 2 - vh * 0.16) / (vh * 0.4));
  });
}

function gambarUlang() {
  let sisa = false;
  layar.forEach(l => {
    const beda = l.tuju - l.kini;
    if (Math.abs(beda) < 0.0008) return;
    sisa = true;
    l.kini += beda * (kursor && l.sentuh === null ? 0.055 : 0.12);
    const jarak = Math.max(0, l.img.offsetHeight - l.bingkai.clientHeight);
    l.img.style.transform = `translate3d(0, ${(-l.kini * jarak).toFixed(1)}px, 0)`;
  });
  if (sisa) requestAnimationFrame(gambarUlang);
  else berjalan = false;
}

function gerakkan() {
  hitungTujuan();
  if (!berjalan && !tenang) { berjalan = true; requestAnimationFrame(gambarUlang); }
}
addEventListener('scroll', gerakkan, { passive: true });
addEventListener('resize', gerakkan);
gerakkan();

// ===== Miring mengikuti kursor (hanya untuk tetikus) =====
if (kursor && !tenang) {
  const miring = (el, kuat) => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * kuat}deg`);
      el.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * kuat}deg`);
    });
  };
  miring(foto, 12);
  layar.forEach(l => {
    miring(l.kartu, 7);
    l.bingkai.addEventListener('pointermove', e => {
      const r = l.bingkai.getBoundingClientRect();
      l.sentuh = batas((e.clientY - r.top) / r.height * 1.2 - 0.1);
      gerakkan();
    });
    l.bingkai.addEventListener('pointerleave', () => { l.sentuh = null; gerakkan(); });
  });

  // Tombol utama sedikit tertarik ke arah kursor.
  $$('.hero__actions .btn, .contact .btn').forEach(btn => {
    btn.addEventListener('pointermove', e => {
      const r = btn.getBoundingClientRect();
      btn.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.18}px ${(e.clientY - r.top - r.height / 2) * 0.3}px`;
    });
    btn.addEventListener('pointerleave', () => { btn.style.translate = ''; });
  });
}

// ===== Penanda menu mengikuti bagian yang sedang dibaca =====
const penanda = document.createElement('span');
penanda.className = 'penanda';
penanda.setAttribute('aria-hidden', 'true');
navMenu.append(penanda);
let aktif = null, terkunci = 0;

function geserPenanda() {
  if (!aktif) return;
  penanda.style.width = `${aktif.offsetWidth}px`;
  penanda.style.height = `${aktif.offsetHeight}px`;
  penanda.style.transform = `translate(${aktif.offsetLeft}px, ${aktif.offsetTop}px)`;
}
function pilihMenu(id) {
  const link = navLinks.find(l => l.getAttribute('href') === `#${id}`);
  if (!link || link === aktif) return;
  aktif?.classList.remove('aktif');
  aktif?.removeAttribute('aria-current');
  aktif = link;
  link.classList.add('aktif');
  link.setAttribute('aria-current', 'true');
  geserPenanda();
}
const daftarBagian = $$('section[id]');
function cariBagian() {
  if (performance.now() < terkunci) return;
  const diUjung = scrollY >= document.body.scrollHeight - innerHeight - 4;
  const lewat = daftarBagian.filter(el => el.getBoundingClientRect().top < innerHeight * 0.5);
  pilihMenu(diUjung && scrollY > 0 ? 'contact' : lewat.at(-1)?.id || 'home');
}
navLinks.forEach(link => link.addEventListener('click', () => {
  // Selama halaman meluncur ke tujuan, penanda langsung menetap di menu yang dipilih.
  terkunci = performance.now() + 1200;
  pilihMenu(link.getAttribute('href').slice(1));
}));
addEventListener('scroll', cariBagian, { passive: true });
cariBagian();
addEventListener('resize', geserPenanda);
document.fonts?.ready.then(geserPenanda);

// ===== Penyaring proyek =====
const filterBtns = $$('.filter-btn');
const kategori = $$('.category').map(el => ({ el, jenis: $('.project-card', el).dataset.category }));
let giliran = 0;

filterBtns.forEach(btn => {
  btn.addEventListener('click', async () => {
    if (btn.classList.contains('active')) return;
    filterBtns.forEach(b => b.classList.toggle('active', b === btn));
    const pilihan = btn.dataset.filter;
    const nomor = ++giliran;
    const cocok = k => pilihan === 'all' || k.jenis === pilihan;
    const bagian = k => [$('.category__header', k.el), ...$$('.project-card', k.el)];
    const keluar = kategori.filter(k => !k.el.hidden && !cocok(k));

    if (!tenang) {
      await Promise.all(keluar.flatMap(bagian).map((el, i) => el.animate(
        { opacity: 0, transform: 'translateY(24px) scale(0.96)' },
        { duration: 240, delay: i * 25, easing: 'ease-in', fill: 'forwards' }
      ).finished.catch(() => {})));
      if (nomor !== giliran) return;
    }
    const masuk = kategori.filter(k => k.el.hidden && cocok(k));
    kategori.forEach(k => { k.el.hidden = !cocok(k); });
    keluar.flatMap(bagian).forEach(el => el.getAnimations().forEach(a => a.cancel()));
    if (!tenang) {
      masuk.flatMap(bagian).forEach((el, i) => el.animate(
        [{ opacity: 0, transform: 'translateY(36px) scale(0.96)' }, { opacity: 1, transform: 'none' }],
        { duration: 650, delay: i * 60, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' }
      ));
    }
    gerakkan();
  });
});

window.animasiSiap = true;
