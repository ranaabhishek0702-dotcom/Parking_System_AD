/**
 * Demo mode.
 *
 * The apps talk to the Firebase emulator on 127.0.0.1. On the hosted copy there
 * is no backend, so nothing ever answers. Rather than show baked-in numbers,
 * the pages run the simulation in the browser: occupancy follows a diurnal
 * demand curve with a random walk, and the tariff comes from the same
 * `calculateDynamicPrice` engine the Cloud Function uses, so prices move the way
 * the real pricing tick moves them.
 *
 * Local development is untouched: on localhost the flag is false and the apps
 * subscribe to the emulator exactly as before. Set NEXT_PUBLIC_DEMO_MODE=1 or
 * =0 to force either path.
 */

export const DEMO_MODE: boolean = (() => {
  const flag = process.env.NEXT_PUBLIC_DEMO_MODE;
  if (flag === '1' || flag === 'true') return true;
  if (flag === '0' || flag === 'false') return false;
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return !(host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local'));
})();
