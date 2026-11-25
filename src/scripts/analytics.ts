// Custom Plausible events. CTA clicks are tracked with plausible-event-* classes (tagged events),
// which Plausible sends before the browser follows the link; these cover everything else.

type Props = Record<string, string>;
type Plausible = ((event: string, options?: { props?: Props }) => void) & { q?: unknown[] };

declare global {
  interface Window { plausible?: Plausible }
}

// Queue events until Plausible's script has loaded (or forever, if it's blocked).
window.plausible = window.plausible || (Object.assign(
  (...args: unknown[]) => { (window.plausible!.q = window.plausible!.q || []).push(args); },
  {},
) as Plausible);

export function track(event: string, props?: Props) {
  window.plausible?.(event, props ? { props } : undefined);
}

// FAQ opens, with the question and the page it's on.
for (const details of document.querySelectorAll<HTMLDetailsElement>('.faq details')) {
  details.addEventListener('toggle', () => {
    if (!details.open) return;
    const question = details.querySelector('summary')?.textContent?.trim() ?? '';
    track('FAQ Open', { question, page: location.pathname });
  });
}
