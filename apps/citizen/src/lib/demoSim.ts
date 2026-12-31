/**
 * Demo mode for the citizen app.
 *
 * The hosted copy has no backend, so this module answers the questions the app
 * would normally ask the Realtime Database: which zones exist, how full they
 * are, which bays are free, and what the current tariff is. Occupancy follows a
 * diurnal demand curve with a random walk; the tariff comes from
 * `calculateDynamicPrice`, the same engine the pricing Cloud Function uses.
 *
 * It is labelled as a simulation in the UI and it never claims to be city data.
 */
import { calculateDynamicPrice, type ZoneType } from '@parksense/shared';

export { DEMO_MODE } from './demoMode';

export interface DemoZoneConfig {
  id: string;
  name: string;
  hindiName: string;
  type: 'market' | 'office' | 'transit' | 'hospital';
  totalBays: number;
  baseHourlyRate: number;
  lat: number;
  lng: number;
}

/** Same nine zones and bay counts the seeder creates (`npm run seed`). */
export const DEMO_ZONE_CONFIG: DemoZoneConfig[] = [
  { id: 'delhi-cp-inner', name: 'Connaught Place Inner Circle', hindiName: 'कनॉट प्लेस इनर सर्कल', type: 'market', totalBays: 45, baseHourlyRate: 40, lat: 28.6328, lng: 77.2197 },
  { id: 'delhi-khan-market', name: 'Khan Market Premium Hub', hindiName: 'खान मार्केट प्रीमियम हब', type: 'market', totalBays: 30, baseHourlyRate: 50, lat: 28.6003, lng: 77.2269 },
  { id: 'delhi-karol-bagh', name: 'Karol Bagh Market', hindiName: 'करोल बाग मार्केट', type: 'market', totalBays: 40, baseHourlyRate: 30, lat: 28.6517, lng: 77.1906 },
  { id: 'delhi-lajpat-nagar', name: 'Lajpat Nagar Central Market', hindiName: 'लाजपत नगर सेंट्रल मार्केट', type: 'market', totalBays: 38, baseHourlyRate: 35, lat: 28.57, lng: 77.2435 },
  { id: 'gurugram-cyber-city', name: 'DLF Cyber City Tech District', hindiName: 'डीएलएफ साइबर सिटी', type: 'office', totalBays: 60, baseHourlyRate: 60, lat: 28.495, lng: 77.0895 },
  { id: 'delhi-aiims-emergency', name: 'AIIMS Emergency & Trauma Care', hindiName: 'एम्स आपातकालीन और ट्रॉमा केयर', type: 'hospital', totalBays: 35, baseHourlyRate: 20, lat: 28.5672, lng: 77.21 },
  { id: 'delhi-chandni-chowk', name: 'Chandni Chowk Heritage Corridor', hindiName: 'चांदनी चौक हेरिटेज कॉरिडोर', type: 'market', totalBays: 30, baseHourlyRate: 25, lat: 28.6562, lng: 77.23 },
  { id: 'gurugram-huda-metro', name: 'Millennium City Metro Terminal', hindiName: 'मिलेनियम सिटी मेट्रो टर्मिनल', type: 'transit', totalBays: 45, baseHourlyRate: 30, lat: 28.4595, lng: 77.0725 },
  { id: 'delhi-nehru-place', name: 'Nehru Place Commercial Square', hindiName: 'नेहरू प्लेस कमर्शियल स्क्वायर', type: 'market', totalBays: 35, baseHourlyRate: 40, lat: 28.5494, lng: 77.2528 }
];

export type DemoVehicleType = 'two_wheeler' | 'car' | 'ev' | 'handicapped';
export type DemoBayStatus = 'available' | 'occupied' | 'reserved' | 'violation' | 'maintenance';

export interface DemoZoneState {
  id: string;
  totalBays: number;
  occupiedBays: number;
  reservedBays: number;
  availableBays: number;
  occupancyRate: number;
  currentRatePerHour: number;
}

export interface DemoBay {
  id: string;
  zoneId: string;
  bayNumber: string;
  vehicleType: DemoVehicleType;
  status: DemoBayStatus;
  isReserved?: boolean;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function diurnalTarget(type: DemoZoneConfig['type'], hourOfDay: number): number {
  const base =
    type === 'office' ? 0.55 : type === 'transit' ? 0.6 : type === 'hospital' ? 0.68 : 0.58;
  const morning = Math.exp(-Math.pow(hourOfDay - 10, 2) / 5) * 0.2;
  const evening = Math.exp(-Math.pow(hourOfDay - 19, 2) / 7) * 0.24;
  const night = hourOfDay >= 23 || hourOfDay <= 5 ? -0.22 : 0;
  return clamp(base + morning + evening + night, 0.1, 0.95);
}

function priceFor(config: DemoZoneConfig, occupancyRate: number, forecast: number, previous: number, now: number): number {
  return calculateDynamicPrice({
    zoneId: config.id,
    zoneType: config.type as ZoneType,
    baseHourlyRate: config.baseHourlyRate,
    currentOccupancyRate: occupancyRate,
    forecastOccupancy45Min: forecast,
    previousEffectiveRate: previous,
    timestamp: now
  }).effectiveRate;
}

/** Starting point for the citizen list: current demand for the time of day. */
export function initialDemoZones(now: number = Date.now()): Record<string, DemoZoneState> {
  const date = new Date(now);
  const hourOfDay = date.getHours() + date.getMinutes() / 60;
  const states: Record<string, DemoZoneState> = {};

  for (const config of DEMO_ZONE_CONFIG) {
    const occupancyRate = diurnalTarget(config.type, hourOfDay);
    const occupiedBays = Math.round(occupancyRate * config.totalBays);
    states[config.id] = {
      id: config.id,
      totalBays: config.totalBays,
      occupiedBays,
      reservedBays: 0,
      availableBays: config.totalBays - occupiedBays,
      occupancyRate: occupiedBays / config.totalBays,
      currentRatePerHour: priceFor(config, occupiedBays / config.totalBays, occupancyRate, config.baseHourlyRate, now)
    };
  }

  return states;
}

export function stepDemoZones(
  previous: Record<string, DemoZoneState>,
  now: number = Date.now()
): Record<string, DemoZoneState> {
  const date = new Date(now);
  const hourOfDay = date.getHours() + date.getMinutes() / 60;
  const next: Record<string, DemoZoneState> = {};

  for (const config of DEMO_ZONE_CONFIG) {
    const before = previous[config.id];
    const target = diurnalTarget(config.type, hourOfDay);
    const startOcc = before ? before.occupancyRate : target;
    const drift = (target - startOcc) * 0.18;
    const noise = (Math.random() - 0.5) * 0.07;

    const occupiedBays = clamp(Math.round((startOcc + drift + noise) * config.totalBays), 0, config.totalBays);
    const occupancyRate = occupiedBays / config.totalBays;
    const forecast = clamp(target + (Math.random() - 0.5) * 0.04, 0.05, 0.99);

    next[config.id] = {
      id: config.id,
      totalBays: config.totalBays,
      occupiedBays,
      reservedBays: before ? before.reservedBays : 0,
      availableBays: config.totalBays - occupiedBays,
      occupancyRate,
      currentRatePerHour: priceFor(config, occupancyRate, forecast, before ? before.currentRatePerHour : config.baseHourlyRate, now)
    };
  }

  return next;
}

/* ------------------------------------------------------------------ *
 * Bays
 * ------------------------------------------------------------------ */

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

interface BaySlot {
  id: string;
  bayNumber: string;
  vehicleType: DemoVehicleType;
}

const layoutCache = new Map<string, BaySlot[]>();

/** A stable set of bays per zone: 55% two-wheeler, 30% car, 12% EV, 6% accessible. */
function bayLayout(config: DemoZoneConfig): BaySlot[] {
  const cached = layoutCache.get(config.id);
  if (cached) return cached;

  const total = config.totalBays;
  const accessible = Math.max(2, Math.round(total * 0.06));
  const ev = Math.max(2, Math.round(total * 0.12));
  const car = Math.max(2, Math.round(total * 0.3));
  const twoWheeler = Math.max(0, total - accessible - ev - car);

  const slots: BaySlot[] = [];
  const push = (vehicleType: DemoVehicleType, prefix: string, count: number) => {
    for (let i = 1; i <= count; i += 1) {
      slots.push({
        id: `${config.id}-${prefix.toLowerCase()}-${i}`,
        bayNumber: `${prefix}-${String(i).padStart(2, '0')}`,
        vehicleType
      });
    }
  };

  push('two_wheeler', '2W', twoWheeler);
  push('car', 'CAR', car);
  push('ev', 'EV', ev);
  push('handicapped', 'HA', accessible);

  // Shuffle once, deterministically, so the grid does not read as blocks of types.
  slots.sort((a, b) => hashString(a.id) - hashString(b.id));
  layoutCache.set(config.id, slots);
  return slots;
}

/** Bays a visitor holds or parks in during this session, by bay id. */
const pinned = new Map<string, DemoBayStatus>();

export function pinBay(bayId: string, status: DemoBayStatus | null): void {
  if (status) pinned.set(bayId, status);
  else pinned.delete(bayId);
}

export function baysForZone(state: DemoZoneState): DemoBay[] {
  const config = DEMO_ZONE_CONFIG.find((zone) => zone.id === state.id);
  if (!config) return [];

  const slots = bayLayout(config);
  const busyOrder = [...slots].sort((a, b) => hashString(`busy-${a.id}`) - hashString(`busy-${b.id}`));
  const busy = new Set(busyOrder.slice(0, Math.min(state.occupiedBays, slots.length)).map((slot) => slot.id));

  return slots.map((slot) => {
    const pinnedStatus = pinned.get(slot.id);
    if (pinnedStatus) {
      return {
        id: slot.id,
        zoneId: state.id,
        bayNumber: slot.bayNumber,
        vehicleType: slot.vehicleType,
        status: pinnedStatus,
        isReserved: pinnedStatus === 'reserved'
      };
    }
    return {
      id: slot.id,
      zoneId: state.id,
      bayNumber: slot.bayNumber,
      vehicleType: slot.vehicleType,
      status: busy.has(slot.id) ? 'occupied' : 'available',
      isReserved: false
    };
  });
}

/** Rupee amount for a stay, priced at the locked rate. */
export function quoteAmount(hourlyRate: number, durationMinutes: number): number {
  return Math.max(0, Math.round((hourlyRate * durationMinutes) / 60));
}
