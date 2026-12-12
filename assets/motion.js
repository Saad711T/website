const markers = [...document.querySelectorAll('.cut')];
const hero = document.querySelector('.hero');
const film = document.querySelector('.film');
const title = film.querySelector('.film-copy');
const video = film.querySelector('video');
const control = film.querySelector('button');
const orbit = document.querySelector(".social-orbit");
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let scheduled = false;
let visible = false;
let pausedByUser = false;
let manualPlay = false;
let failed = false;

async function syncVideo() {
  if (!visible || document.hidden || pausedByUser || (reduced.matches && !manualPlay)) {
    video.pause();
    return;
  }
  if (failed) return;
  if (!video.hasAttribute('src')) video.src = video.dataset.src;
  try {
    await video.play();
  } catch (error) {
    if (error.name === 'NotAllowedError') {
      control.hidden = false;
      updateControl();
    }
  }
}

function updateControl() {
  control.textContent = video.paused ? 'تشغيل الفيديو' : 'إيقاف الفيديو';
}
video.addEventListener('loadeddata', () => {
  film.classList.add('has-picture');
  control.hidden = false;
});
video.addEventListener('play', updateControl);
video.addEventListener('pause', updateControl);
video.addEventListener('error', () => {
  failed = true;
  control.hidden = true;
  film.classList.remove('has-picture');
});
control.addEventListener('click', () => {
  pausedByUser = !video.paused;
  manualPlay = !pausedByUser;
  syncVideo();
});
function progress(top, height) {
  return Math.max(0, Math.min(1, 1 - top / height));
}
function draw() {
  scheduled = false;
  const height = document.documentElement.clientHeight;
  const [, filmTop, galleryTop] = markers.map(marker => marker.getBoundingClientRect().top);
  const enteringFilm = progress(filmTop,height);
  const enteringGallery = progress(galleryTop,height);
  if (!reduced.matches) {
    hero.style.setProperty('--scale', 1 - .12 * enteringFilm);
    hero.style.setProperty('--light', 1 - .55 * enteringFilm);
    title.style.setProperty('--scale', .88 + .12 * enteringFilm - .1 * enteringGallery);
    title.style.setProperty('--light', 1 - .6 * enteringGallery);
  }
  const orbitVisible = galleryTop < height && markers[3].getBoundingClientRect().top > 0;
  orbit.classList.toggle('in-view', orbitVisible && !document.hidden);
  const onScreen = filmTop < height * .96 && galleryTop > height * .04;
  if (onScreen !== visible) {
    visible = onScreen;
    if (visible && reduced.matches && !failed) { control.hidden = false; updateControl(); }
    syncVideo();
  }
}
function schedule() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(draw); }
}
window.addEventListener('scroll', schedule, {passive:true});
window.addEventListener('resize', schedule);
window.addEventListener('pageshow', schedule);
document.addEventListener('visibilitychange', () => { syncVideo(); schedule(); });
reduced.addEventListener('change', () => {
  manualPlay = false;
  if (visible && !failed) { control.hidden = false; updateControl(); }
  syncVideo(); schedule();
});
draw();
