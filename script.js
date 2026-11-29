'use strict';

// Tetapkan nombor sebenar dalam format antarabangsa tanpa + atau ruang.
// Contoh format Malaysia: kod negara 60 diikuti nombor tanpa sifar awal.
// Biarkan kosong untuk mengekalkan pratonton demo tanpa menghantar mesej.
const WHATSAPP_NUMBER = '60189016696';

const books = Object.freeze({
  nota: 'Nota Mudah Makhraj & Sifat Huruf berserta Gambar',
  latihan: 'Kesimpulan Makhraj & Sifat Huruf berserta Latihan',
  tajwid: 'Terjemahan Tajwid al-Nasyr Ibn al-Jazari',
  akhlak: 'Akhlak Pendukung al-Quran'
});

const themeToggle = document.getElementById('theme-toggle');
function updateThemeControl() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  document.querySelector('meta[name="theme-color"]').setAttribute('content', isDark ? '#121e1a' : '#fcfbf7');
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', isDark ? 'Aktifkan mod terang' : 'Aktifkan mod gelap');
  document.getElementById('theme-icon').setAttribute('href', isDark ? '#i-sun' : '#i-moon');
}
themeToggle.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('uthmani-theme', theme); } catch { /* Mod masih berfungsi tanpa storan. */ }
  updateThemeControl();
});
updateThemeControl();

function buildMessage(selection) {
  if (selection === 'program-daurah') {
    if (Date.now() >= Date.parse('2026-12-03T13:00:00+08:00')) return 'Assalamualaikum. Saya ingin bertanya tentang Daurah Kitab Akhlaq Hamalat al-Quran bersama Ustaz Abu Sulaim yang berlangsung pada 3 Disember 2026. Terima kasih.';
    return 'Assalamualaikum. Saya ingin mendaftar / bertanya tentang Daurah Kitab Akhlaq Hamalat al-Quran bersama Ustaz Abu Sulaim pada 3 Disember 2026, 9.00 pagi hingga 1.00 petang. Boleh bantu saya dengan penyertaan fizikal di Tanah Merah atau dalam talian melalui Google Meet? Terima kasih.';
  }
  if (selection === 'promosi') {
    const bookTitle = books[document.body.dataset.book];
    return `Assalamualaikum. Saya ingin bertanya tentang promosi semasa ${bookTitle ? `untuk buku ${bookTitle}` : 'bagi koleksi buku Karya Uthmani'}. Boleh maklumkan tawaran, syarat dan tempoh promosi yang tersedia? Terima kasih.`;
  }
  if (selection === 'pakej') {
    return `Assalamualaikum. Saya berminat untuk membeli pakej koleksi empat buku Karya Uthmani:\n\n${Object.values(books).map((title, i) => `${i + 1}. ${title}`).join('\n')}\n\nBoleh maklumkan harga pakej, status stok dan cara pembelian? Terima kasih.`;
  }
  if (books[selection]) {
    return `Assalamualaikum. Saya berminat untuk membuat pembelian buku:\n\n${books[selection]}\n\nBoleh maklumkan status stok dan jumlah bayaran? Terima kasih.`;
  }
  return 'Assalamualaikum. Saya ingin membuat pembelian buku Karya Uthmani. Boleh bantu saya dengan maklumat buku, harga dan cara pembelian? Terima kasih.';
}

const dialog = document.getElementById('order-dialog');
const messagePreview = document.getElementById('message-preview');
const copyStatus = document.getElementById('copy-status');
let lastOrderButton;

document.addEventListener('click', event => {
  const button = event.target.closest('[data-order]');
  if (!button) return;
  const campaign = getActivePromotions().find(item => item.id === button.dataset.promotion);
  const option = campaign?.options?.find(item => item.id === button.dataset.option);
  const message = button.dataset.promotion
    ? (campaign ? `Assalamualaikum. Saya berminat dengan promosi “${campaign.title}”.\n\nPilihan: ${option ? `${option.title} — ${option.price}\n${option.description}` : campaign.offer}\n\n${campaign.terms}\n\nBoleh sahkan stok dan cara pembelian? Terima kasih.` : 'Assalamualaikum. Saya ingin menyemak tawaran terkini kerana kempen yang saya lihat telah tamat. Boleh maklumkan promosi yang masih tersedia? Terima kasih.')
    : buildMessage(button.dataset.order);
  if (/^[1-9]\d{7,14}$/.test(WHATSAPP_NUMBER)) {
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    return;
  }
  lastOrderButton = button;
  messagePreview.value = message;
  copyStatus.textContent = '';
  dialog.showModal();
});

function getActivePromotions(now = new Date()) {
  const campaigns = typeof PROMOTIONS === 'undefined' ? [] : PROMOTIONS;
  return campaigns.filter(campaign => {
    if (campaign.enabled !== true || !campaign.id || !campaign.title || !campaign.offer) return false;
    const start = campaign.startsAt == null ? -Infinity : Date.parse(campaign.startsAt);
    const end = campaign.endsAt == null ? Infinity : Date.parse(campaign.endsAt);
    return !Number.isNaN(start) && !Number.isNaN(end) && start < end && now.getTime() >= start && now.getTime() < end;
  });
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));
}

function promotionPeriod(campaign) {
  if (campaign.endLabel) return campaign.endLabel;
  const format = value => new Intl.DateTimeFormat('ms-MY', {
    timeZone: 'Asia/Kuala_Lumpur', day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  }).format(new Date(value));
  if (campaign.endsAt) return `Tamat ${format(campaign.endsAt)} (waktu Malaysia)`;
  if (campaign.startsAt) return `Bermula ${format(campaign.startsAt)} · sehingga dimaklumkan`;
  return 'Tempoh: sehingga dimaklumkan oleh penerbit';
}

function renderPromotions() {
  document.querySelectorAll('[data-promotions]').forEach(container => {
    const bookId = document.body.dataset.book;
    const campaigns = getActivePromotions().filter(campaign => !bookId || !campaign.bookIds?.length || campaign.bookIds.includes(bookId));
    const markup = campaigns.length ? campaigns.map(campaign => `
      <article class="promotion-card">
        ${campaign.poster ? `<button type="button" class="poster-preview" data-lightbox="${escapeHtml(campaign.poster)}" data-caption="${escapeHtml(campaign.title)}" aria-label="Besarkan poster ${escapeHtml(campaign.title)}"><img src="${escapeHtml(campaign.poster)}" alt="Poster ${escapeHtml(campaign.title)}" width="1122" height="1402" loading="lazy"><span>Tekan untuk besarkan poster</span></button>` : ''}
        <span class="promotion-label">PROMOSI SEMASA</span>
        <h3>${escapeHtml(campaign.title)}</h3>
        <p>${escapeHtml(campaign.description)}</p>
        <p class="promotion-offer">${escapeHtml(bookId && campaign.options ? campaign.options.filter(option => option.bookIds.includes(bookId)).map(option => `${option.title} ${option.price}`).join(' · ') : campaign.offer)}</p>
        <p class="promotion-period">${escapeHtml(promotionPeriod(campaign))}</p>
        ${campaign.terms ? `<p class="promotion-terms">${escapeHtml(campaign.terms)}</p>` : ''}
        ${campaign.options ? `<div class="promotion-options">${campaign.options.filter(option => !bookId || option.bookIds.includes(bookId)).map(option => `<div class="promotion-option"><h4>${escapeHtml(option.title)} <strong>${escapeHtml(option.price)}</strong></h4><p class="promotion-saving">${escapeHtml(option.saving)}</p><p>${escapeHtml(option.description)}</p><button class="button" data-order="pakej" data-promotion="${escapeHtml(campaign.id)}" data-option="${escapeHtml(option.id)}">Tempah ${escapeHtml(option.title)}</button></div>`).join('')}</div>` : `<button class="button" data-order="${escapeHtml(campaign.order || 'pertanyaan')}" data-promotion="${escapeHtml(campaign.id)}">${escapeHtml(campaign.buttonLabel || 'Tanya promosi ini')}</button>`}
      </article>`).join('') : `<div class="promotion-empty"><div><span class="promotion-label">MAKLUMAT PROMOSI</span><h3>${bookId ? 'Belum ada promosi untuk judul ini.' : 'Belum ada promosi diumumkan.'}</h3><p>Anda masih boleh bertanya tentang harga buku dan pakej koleksi terus kepada penerbit.</p></div><button class="button button-outline" data-order="promosi">Tanya promosi semasa</button></div>`;
    if (container.dataset.rendered !== markup) {
      container.innerHTML = markup;
      container.dataset.rendered = markup;
    }
  });
}
renderPromotions();
function updateProgramStatus() {
  const ended = Date.now() >= Date.parse('2026-12-03T13:00:00+08:00');
  document.querySelectorAll('[data-program-status]').forEach(element => {
    element.textContent = ended ? 'PROGRAM TELAH SELESAI' : 'PENYERTAAN PERCUMA · TERBUKA KEPADA SEMUA';
  });
  document.querySelectorAll('[data-program-registration]').forEach(element => { element.hidden = ended; });
  document.querySelectorAll('[data-order="program-daurah"]').forEach(element => {
    element.textContent = ended ? 'Tanya tentang program' : 'Daftar / tanya di WhatsApp';
  });
  const promotionEnded = Date.now() >= Date.parse('2027-01-01T00:00:00+08:00');
  document.querySelectorAll('[data-year-end-status]').forEach(element => {
    element.textContent = promotionEnded ? 'PROMOSI AKHIR TAHUN 2026 TELAH TAMAT' : 'SEHINGGA 31 DISEMBER 2026 · STOK TERHAD';
  });
  document.querySelectorAll('[data-year-end-offer]').forEach(element => { element.hidden = promotionEnded; });
}
updateProgramStatus();
setInterval(() => { renderPromotions(); updateProgramStatus(); }, 60000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) { renderPromotions(); updateProgramStatus(); }
});

document.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  const rect = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
});
dialog.addEventListener('close', () => lastOrderButton?.focus());

document.getElementById('copy-message').addEventListener('click', async () => {
  try {
    if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(messagePreview.value);
    copyStatus.textContent = 'Mesej telah disalin.';
  } catch {
    messagePreview.focus();
    messagePreview.select();
    copyStatus.textContent = 'Pilih Salin pada peranti anda atau tekan Ctrl+C / ⌘C.';
  }
});

let lightboxDialog;
let lightboxImg;
let lightboxCaption;
let lastLightboxTrigger;

function ensureLightbox() {
  if (lightboxDialog) return;
  lightboxDialog = document.createElement('dialog');
  lightboxDialog.id = 'image-dialog';
  lightboxDialog.className = 'lightbox-dialog';
  lightboxDialog.setAttribute('aria-label', 'Pratonton imej');
  lightboxDialog.innerHTML = '<div class="lightbox-content"><button type="button" class="close-dialog" aria-label="Tutup pratonton"><svg class="icon"><use href="#i-close"/></svg></button><img alt=""><p class="lightbox-caption"></p></div>';
  document.body.appendChild(lightboxDialog);
  lightboxImg = lightboxDialog.querySelector('img');
  lightboxCaption = lightboxDialog.querySelector('.lightbox-caption');
  lightboxDialog.querySelector('.close-dialog').addEventListener('click', () => lightboxDialog.close());
  lightboxDialog.addEventListener('click', event => {
    const rect = lightboxDialog.getBoundingClientRect();
    if (event.target === lightboxDialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) lightboxDialog.close();
  });
  lightboxDialog.addEventListener('close', () => lastLightboxTrigger?.focus());
}

document.addEventListener('click', event => {
  const trigger = event.target.closest('[data-lightbox]');
  if (!trigger) return;
  ensureLightbox();
  lastLightboxTrigger = trigger;
  lightboxImg.src = trigger.dataset.lightbox;
  lightboxImg.alt = trigger.dataset.caption || '';
  lightboxCaption.textContent = trigger.dataset.caption || '';
  lightboxDialog.showModal();
});

document.getElementById('year').textContent = String(new Date().getFullYear());

// Karusel hero: kawalan manual, sapuan telefon dan putaran automatik boleh dijeda.
const heroCarousel = document.querySelector('.hero-carousel');
if (heroCarousel) {
  const track = heroCarousel.querySelector('.hero-track');
  const slides = [...track.querySelectorAll('.hero-slide')];
  const selectors = [...heroCarousel.querySelectorAll('[data-slide]')];
  const controls = heroCarousel.querySelector('.hero-controls');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 0;
  let autoplay = !reducedMotion.matches;
  let timer;
  let pointerStart;
  let suppressClick = false;

  function schedule() {
    clearTimeout(timer);
    if (autoplay && !document.hidden && !track.contains(document.activeElement) && !document.querySelector('dialog[open]')) {
      timer = setTimeout(() => { showSlide(current + 1); schedule(); }, 7000);
    }
  }

  function showSlide(index, manual = false) {
    current = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${current * 100}%)`;
    slides.forEach((slide, i) => {
      slide.inert = i !== current;
      slide.setAttribute('aria-hidden', String(i !== current));
      selectors[i].setAttribute('aria-pressed', String(i === current));
    });
    heroCarousel.querySelector('.hero-counter').textContent = `${current + 1} / ${slides.length}`;
    if (manual) {
      schedule();
      heroCarousel.querySelector('[data-slide-announcement]').textContent = slides[current].getAttribute('aria-label');
    }
  }

  selectors.forEach((button, index) => button.addEventListener('click', () => showSlide(index, true)));
  heroCarousel.querySelector('[data-slide-prev]').addEventListener('click', () => showSlide(current - 1, true));
  heroCarousel.querySelector('[data-slide-next]').addEventListener('click', () => showSlide(current + 1, true));
  // Fokus pada pautan dalam slide atau poster terbuka menjeda sementara sahaja.
  // Navigasi titik, klik Sebelum/Seterusnya dan swipe memulakan semula sela 7 saat.
  document.addEventListener('focusin', schedule);
  document.addEventListener('focusout', () => queueMicrotask(schedule));
  document.addEventListener('close', () => queueMicrotask(schedule), true);
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', () => { autoplay = !reducedMotion.matches; schedule(); });
  controls.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showSlide(current + (event.key === 'ArrowRight' ? 1 : -1), true);
    }
  });
  track.addEventListener('pointerdown', event => {
    suppressClick = false;
    pointerStart = event.pointerType === 'touch' ? { x: event.clientX, y: event.clientY } : null;
  });
  track.addEventListener('pointerup', event => {
    if (!pointerStart) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      suppressClick = true;
      showSlide(current + (dx < 0 ? 1 : -1), true);
    }
  });
  track.addEventListener('pointercancel', () => { pointerStart = null; });
  track.addEventListener('click', event => {
    if (suppressClick) { event.preventDefault(); event.stopPropagation(); suppressClick = false; }
  }, true);
  controls.hidden = false;
  heroCarousel.querySelectorAll('.hero-nav').forEach(button => { button.hidden = false; });
  showSlide(0);
  schedule();
}
