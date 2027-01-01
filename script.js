const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const site = $('.site');
const header = $('.topbar');
const nav = $('#main-nav');
const burger = $('.hamburger');
const toast = $('.toast');

/* Dark mode */
const modeButton = $('.mode');
function setDark(dark) {
  site.classList.toggle('night', dark);
  modeButton.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  modeButton.title = dark ? 'Light mode' : 'Dark mode';
}
try { setDark(localStorage.getItem('portfolio-mode') === 'dark'); } catch {}
modeButton.addEventListener('click', () => {
  const dark = !site.classList.contains('night');
  setDark(dark);
  try { localStorage.setItem('portfolio-mode', dark ? 'dark' : 'light'); } catch {}
});

/* Header and active menu item */
function onScroll() {
  let current = 'home';
  $$('[data-section]').forEach(section => {
    if (section.getBoundingClientRect().top <= Math.max(104, innerHeight * 0.32)) current = section.id;
  });
  if (document.documentElement.scrollHeight - innerHeight - scrollY < 3) current = 'contact';
  header.classList.toggle('floated', scrollY > 50 || nav.classList.contains('open'));
  $$('a', nav).forEach(link => {
    if (link.hash === '#' + current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

/* Mobile menu */
function setMenu(open) {
  nav.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  onScroll();
}
burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
$$('a', header).forEach(link => link.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
addEventListener('pointerdown', e => { if (!header.contains(e.target)) setMenu(false); });

/* Local time */
const clock = $('time[data-zone]');
const formatter = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric', minute: '2-digit', hour12: true, timeZone: clock.dataset.zone
});
const tick = () => { clock.textContent = formatter.format(new Date()); };
tick();
setInterval(tick, 10000);

/* Grid / list view */
const projectList = $('.projects');
$$('[data-view]').forEach(button => button.addEventListener('click', () => {
  projectList.className = 'projects ' + button.dataset.view;
  $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', b === button));
}));

/* Project popup */
const projects = $$('.project');
const modal = $('.project-modal');
let selected = 0;

function showProject(index) {
  selected = index;
  const card = projects[index];
  const title = $('.name', card).textContent;
  const image = $('.cover img', card);
  $('.detail-pic img', modal).src = image.src;
  $('.details-meta', modal).textContent = [
    $('.category', card).textContent,
    $('.year', card).textContent,
    $('.sample', card) ? 'Sample project' : ''
  ].filter(Boolean).join('  ·  ');
  $('h2', modal).textContent = title;
  $('.description p', modal).textContent = $('template', card).content.textContent;
  const visit = $('.visit', modal);
  visit.hidden = !card.dataset.url;
  if (card.dataset.url) visit.href = card.dataset.url;
  modal.setAttribute('aria-label', title);
  $('.detail-scroll', modal).scrollTop = 0;
}
projects.forEach((card, index) => card.addEventListener('click', () => {
  showProject(index);
  modal.showModal();
  document.body.style.overflow = 'hidden';
}));
$('.close-project').addEventListener('click', () => modal.close());
$('.next').addEventListener('click', () => showProject((selected + 1) % projects.length));
modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
modal.addEventListener('close', () => { document.body.style.overflow = ''; });

/* Copy email */
const copyButton = $('.email button');
let toastTimer;
function notify(message) {
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 3500);
}
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('.email a').textContent);
    copyButton.classList.add('copied');
    setTimeout(() => copyButton.classList.remove('copied'), 2500);
    notify('Email address copied');
  } catch {
    notify('Select the email address to copy it.');
  }
});

$('#year').textContent = new Date().getFullYear();
onScroll();
