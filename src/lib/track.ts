// One place for conversion events. Wire to your analytics by setting window.dataLayer (GTM),
// window.plausible or window.posthog; in development events are logged to the console.
type Props = Record<string, string | number | boolean | undefined>;
declare global { interface Window { dataLayer?: unknown[]; plausible?: (e: string, o?: { props: Props }) => void; posthog?: { capture: (e: string, p?: Props) => void } } }
export function track(event: string, props: Props = {}) {
  if (typeof window === 'undefined') return;
  window.dataLayer?.push({ event, ...props });
  window.plausible?.(event, { props });
  window.posthog?.capture(event, props);
  if (process.env.NODE_ENV !== 'production') console.debug('[track]', event, props);
}
