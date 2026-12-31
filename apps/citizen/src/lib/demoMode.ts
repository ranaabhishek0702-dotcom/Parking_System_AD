/**
 * Demo mode: true on the hosted copy, where there is no Firebase backend.
 *
 * On localhost the apps talk to the emulator exactly as before. Set
 * NEXT_PUBLIC_DEMO_MODE=1 or =0 to force either path.
 */
export const DEMO_MODE: boolean = (() => {
  const flag = process.env.NEXT_PUBLIC_DEMO_MODE;
  if (flag === '1' || flag === 'true') return true;
  if (flag === '0' || flag === 'false') return false;
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return !(host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local'));
})();
