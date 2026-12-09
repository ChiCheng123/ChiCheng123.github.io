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
