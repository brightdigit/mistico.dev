// Client-side channel filter (All / Stable / Beta) for /releases/.
// Revealed only when JS runs so the page works without JavaScript.

const filter = document.querySelector<HTMLElement>('[data-release-filter]');
const entries = [...document.querySelectorAll<HTMLElement>('[data-release]')];
const empty = document.querySelector<HTMLElement>('[data-release-filter-empty]');
const emptyName = empty?.querySelector<HTMLElement>('[data-channel-name]') ?? null;

if (filter && entries.length > 0) {
  const buttons = [...filter.querySelectorAll<HTMLButtonElement>('button[data-value]')];
  const labels: Record<string, string> = {
    all: 'releases',
    stable: 'stable releases',
    beta: 'beta releases',
  };

  const apply = (value: string) => {
    let visible = 0;
    for (const entry of entries) {
      const show = value === 'all' || entry.dataset.channel === value;
      entry.hidden = !show;
      if (show) visible += 1;
    }
    for (const btn of buttons) {
      btn.setAttribute('aria-pressed', String(btn.dataset.value === value));
    }
    if (empty) {
      empty.hidden = visible > 0;
      if (emptyName) emptyName.textContent = labels[value] ?? 'releases';
    }
  };

  filter.hidden = false;
  for (const btn of buttons) {
    btn.addEventListener('click', () => apply(btn.dataset.value ?? 'all'));
  }
}
