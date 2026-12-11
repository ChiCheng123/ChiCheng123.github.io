const stage = document.querySelector('.portrait-stage');
const portrait = stage.querySelector('.portrait');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
let reaction;

function resetPortrait() {
  portrait.style.removeProperty('--tilt-x');
  portrait.style.removeProperty('--tilt-y');
}

stage.addEventListener('pointermove', event => {
  if (reducedMotion.matches || !finePointer.matches || event.pointerType === 'touch') return;
  const bounds = stage.getBoundingClientRect();
  const x = (event.clientX - bounds.left) / bounds.width - 0.5;
  const y = (event.clientY - bounds.top) / bounds.height - 0.5;
  portrait.style.setProperty('--tilt-x', (-12 * y).toFixed(2) + 'deg');
  portrait.style.setProperty('--tilt-y', (14 * x).toFixed(2) + 'deg');
});
stage.addEventListener('pointerleave', resetPortrait);
stage.addEventListener('pointercancel', resetPortrait);

portrait.addEventListener('click', () => {
  if (reducedMotion.matches || !portrait.animate) return;
  reaction?.cancel();
  const rest = getComputedStyle(portrait).transform;
  reaction = portrait.animate([
    { transform: rest },
    { transform: 'translateY(-5px) rotate(-4deg) scale(1.02)', offset: 0.28 },
    { transform: 'translateY(1px) rotate(3deg)', offset: 0.58 },
    { transform: 'rotate(0deg)', offset: 0.82 },
    { transform: rest }
  ], { duration: 500, easing: 'ease-out' });
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    reaction?.cancel();
    resetPortrait();
  }
});

const themeSwitch = document.querySelector('.theme-switch');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const themeKey = 'cheng-chi.theme';
let preferredTheme;
try { preferredTheme = localStorage.getItem(themeKey); } catch {}

function applyTheme() {
  const theme = ['dark', 'light'].includes(preferredTheme)
    ? preferredTheme : (systemTheme.matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  themeSwitch.setAttribute('aria-checked', String(theme === 'dark'));
}
applyTheme();
themeSwitch.hidden = false;
themeSwitch.addEventListener('click', () => {
  preferredTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  try { localStorage.setItem(themeKey, preferredTheme); } catch {}
});
systemTheme.addEventListener('change', applyTheme);
window.addEventListener('storage', event => {
  if (event.key === themeKey || event.key === null) {
    preferredTheme = event.newValue;
    applyTheme();
  }
});

const filters = document.querySelector('.topic-filters');
const topicButtons = filters.querySelectorAll('button[data-topic]');

const published = document.getElementById('published');
const headings = published.querySelectorAll('h3[id]');
const papers = [...published.querySelectorAll('article.paper')];

papers.sort((a, b) => b.dataset.published.localeCompare(a.dataset.published));
published.append(...papers);

function showTopic(topic) {
  for (const paper of papers) {
    paper.hidden = topic !== 'all' && paper.dataset.topic !== topic;
  }
  for (const heading of headings) {
    heading.hidden = heading.id !== topic;
  }
  for (const button of topicButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.topic === topic));
  }
}

for (const button of topicButtons) {
  button.addEventListener('click', () => showTopic(button.dataset.topic));
}
filters.hidden = false;

function revealPublicationAnchor() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.hidden && published.contains(target)) {
    showTopic(target.dataset.topic || target.id);
    target.scrollIntoView();
  }
}
revealPublicationAnchor();
window.addEventListener('hashchange', revealPublicationAnchor);
