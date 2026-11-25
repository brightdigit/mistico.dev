// Plausible tagged-event classes for a call to action. Plausible reads these on click.
export const ctaClasses = (position: string) =>
  ['plausible-event-name=CTA+Click', `plausible-event-position=${position}`];
