// Steps the hero window through its frames as the page scrolls (see HeroSequence.astro).
// Adds .is-playing to the container, which turns on pinning in global.css; without it only frame 0 shows.

const seq = document.querySelector<HTMLElement>('[data-hero-seq]');
const frames = seq ? [...seq.querySelectorAll<HTMLElement>('[data-frame]')] : [];
const enabled = window.matchMedia('(min-width: 861px) and (prefers-reduced-motion: no-preference)');

if (seq && frames.length > 1) {
  let current = -1;
  let queued = false;

  const show = (index: number) => {
    if (index === current) return;
    frames.forEach((f, i) => f.classList.toggle('is-active', i === index));
    current = index;
  };

  const update = () => {
    queued = false;
    if (!enabled.matches) {
      seq.classList.remove('is-playing');
      show(0);
      return;
    }
    seq.classList.add('is-playing');
    // Progress through the pinned stretch: 0 when the stage pins, 1 when it lets go.
    const rect = seq.getBoundingClientRect();
    const travel = seq.offsetHeight - (seq.firstElementChild as HTMLElement).offsetHeight;
    const pinTop = parseFloat(getComputedStyle(seq).getPropertyValue('--seq-top')) || 0;
    const p = travel > 0 ? Math.min(1, Math.max(0, (pinTop - rect.top) / travel)) : 0;
    show(Math.min(frames.length - 1, Math.floor(p * frames.length)));
  };

  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };

  update();
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  enabled.addEventListener('change', queue);
}
