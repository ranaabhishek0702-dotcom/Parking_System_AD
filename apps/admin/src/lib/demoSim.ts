/**
 * Browser-side parking simulation for the hosted demo.
 *
 * Occupancy for each zone follows a diurnal demand curve plus a random walk, so
 * bays fill and empty while you watch. The hourly tariff is not invented here:
 * it comes from `calculateDynamicPrice` in @parksense/shared, the same engine
 * the pricing Cloud Function calls, fed the simulated occupancy and a forecast.
 *
 * Nothing here pretends to be city data. The UI labels it as a simulation.
 */
import { calculateDynamicPrice, type ZoneType } from '@parksense/shared';

export { DEMO_MODE } from './demoMode';

export type DemoSpeed = '1x' | '10x' | '60x';

export type DemoScenario =
  | 'normal-weekday'
  | 'ipl-match-night'
  | 'diwali-shopping-rush'
  | 'monsoon-deluge'
  | 'illegal-parking-surge';

export interface DemoControl {
  speed: DemoSpeed;
  scenario: DemoScenario;
  seed: string;
}

/** One tick of the UI clock, per speed setting. */
export const DEMO_TICK_MS: Record<DemoSpeed, number> = {
  '1x': 2500,
  '10x': 350,
  '60x': 80
};

const SCENARIO_OCCUPANCY: Record<DemoScenario, number> = {
  'normal-weekday': 1.0,
  'ipl-match-night': 1.22,
  'diwali-shopping-rush': 1.16,
  'monsoon-deluge': 0.82,
  'illegal-parking-surge': 1.02
};

const SCENARIO_VIOLATIONS: Record<DemoScenario, number> = {
  'normal-weekday': 4,
  'ipl-match-night': 6,
  'diwali-shopping-rush': 5,
  'monsoon-deluge': 7,
  'illegal-parking-surge': 13
};

let control: DemoControl = {
  speed: '10x',
  scenario: 'normal-weekday',
  seed: 'parksense-2026-delhi'
};

const controlListeners = new Set<(c: DemoControl) => void>();

export function getDemoControl(): DemoControl {
  return control;
}

export function setDemoControl(patch: Partial<DemoControl>): void {
  control = { ...control, ...patch };
  controlListeners.forEach((listener) => listener(control));
}

export function subscribeDemoControl(listener: (c: DemoControl) => void): () => void {
  controlListeners.add(listener);
  return () => {
    controlListeners.delete(listener);
  };
}

/** The fields the simulation needs from a zone, and writes back. */
export interface DemoZoneLike {
  id: string;
  type: 'market' | 'office' | 'transit' | 'hospital' | 'school';
  totalBays: number;
  baseHourlyRate: number;
  occupiedBays: number;
  reservedBays: number;
  availableBays: number;
  occupancyRate: number;
  currentRatePerHour: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Share of bays we expect to be taken at a given hour: a low base, a commute
 * bump around 10:00, a market/evening bump around 19:00, and a quiet night.
 */
function diurnalTarget(type: DemoZoneLike['type'], hourOfDay: number): number {
  const base =
    type === 'office' ? 0.55 : type === 'transit' ? 0.60 : type === 'hospital' ? 0.68 : 0.58;
  const morning = Math.exp(-Math.pow(hourOfDay - 10, 2) / 5) * 0.20;
  const evening = Math.exp(-Math.pow(hourOfDay - 19, 2) / 7) * 0.24;
  const night = hourOfDay >= 23 || hourOfDay <= 5 ? -0.22 : 0;
  return clamp(base + morning + evening + night, 0.10, 0.95);
}

function targetFor(zone: DemoZoneLike, now: number): number {
  const date = new Date(now);
  const hourOfDay = date.getHours() + date.getMinutes() / 60;
  const seasonal = SCENARIO_OCCUPANCY[control.scenario] ?? 1;
  return clamp(diurnalTarget(zone.type, hourOfDay) * seasonal, 0.08, 0.96);
}

/**
 * Advance every zone by one tick and return the updated map.
 */
export function stepDemoZones<T extends DemoZoneLike>(
  zones: Record<string, T>,
  now: number = Date.now()
): Record<string, T> {
  const next: Record<string, T> = {};

  for (const [zoneId, zone] of Object.entries(zones)) {
    const target = targetFor(zone, now);
    const drift = (target - zone.occupancyRate) * 0.18;
    const noise = (Math.random() - 0.5) * 0.06;

    const occupiedBays = clamp(
      Math.round((zone.occupancyRate + drift + noise) * zone.totalBays),
      0,
      zone.totalBays
    );
    const occupancyRate = zone.totalBays > 0 ? occupiedBays / zone.totalBays : 0;

    const forecastOccupancy = clamp(target + (Math.random() - 0.5) * 0.04, 0.05, 0.99);

    const pricing = calculateDynamicPrice({
      zoneId,
      zoneType: zone.type as ZoneType,
      baseHourlyRate: zone.baseHourlyRate,
      currentOccupancyRate: occupancyRate,
      forecastOccupancy45Min: forecastOccupancy,
      previousEffectiveRate: zone.currentRatePerHour,
      timestamp: now
    });

    next[zoneId] = {
      ...zone,
      occupiedBays,
      reservedBays: 0,
      availableBays: zone.totalBays - occupiedBays,
      occupancyRate,
      currentRatePerHour: pricing.effectiveRate
    };
  }

  return next;
}

/** Violations drift around the level the active scenario implies. */
export function stepDemoViolations(current: number): number {
  const target = SCENARIO_VIOLATIONS[control.scenario] ?? 4;
  const step = Math.random() < 0.35 ? (Math.random() < 0.5 ? -1 : 1) : 0;
  return clamp(current + step, Math.max(1, target - 2), target + 3);
}
