/**
 * Predictive Maintenance Simulation Engine
 *
 * Stateful simulation – each tick applies small, realistic increments to
 * a persistent live-state rather than generating all-new random values.
 * This prevents the "everything jumps every few seconds" behaviour.
 *
 * Update cadence: every 15 seconds (configurable via UPDATE_INTERVAL_MS).
 */

import type {
  Asset, AssetType, AssetStatus, Severity, SensorReading,
  AssetThresholds, AIPrediction, AIRecommendation, MaintenanceRecord,
  AssetAlert, WorkOrder, SystemMetrics, FleetInsight,
} from '@/types';

// ─── Config ──────────────────────────────────────────────────────────────────
const UPDATE_INTERVAL_MS = 15_000;

// ─── Tiny helpers ─────────────────────────────────────────────────────────────
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const randBetween = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
const randInt = (lo: number, hi: number) => Math.floor(lo + Math.random() * (hi - lo + 1));
/** Apply a tiny Gaussian-like nudge (±fraction of value) */
const nudge = (v: number, fraction: number) =>
  v + (Math.random() - 0.5) * 2 * v * fraction;

// ─── Static asset catalogue ───────────────────────────────────────────────────
interface AssetDef {
  id: string; name: string; type: AssetType;
  plant: string; line: string;
  model: string; manufacturer: string; serialNumber: string;
  technician: string; criticality: number;
  // Nominal (healthy) sensor values
  nomVibration: number; nomTemp: number; nomPressure: number;
  nomCurrent: number; nomRPM: number;
  // How fast health decays (points per day, slow)
  degradationRate: number;
  // Starting health (0-100) for the demo
  initHealth: number;
}

const CATALOGUE: AssetDef[] = [
  {
    id: 'CMP-A3-001', name: 'Compressor Unit A3', type: 'compressor',
    plant: 'Plant A', line: 'Line 3', model: 'Atlas Copco GA55', manufacturer: 'Atlas Copco',
    serialNumber: 'AC-2019-44821', technician: 'Rajesh Kumar', criticality: 9.2,
    nomVibration: 2.8, nomTemp: 68, nomPressure: 8.2, nomCurrent: 95, nomRPM: 1480,
    degradationRate: 0.06, initHealth: 38,
  },
  {
    id: 'PMP-B2-015', name: 'Centrifugal Pump B2', type: 'pump',
    plant: 'Plant B', line: 'Line 2', model: 'KSB Etanorm 65-200', manufacturer: 'KSB',
    serialNumber: 'KSB-2020-88234', technician: 'Priya Sharma', criticality: 7.8,
    nomVibration: 1.9, nomTemp: 72, nomPressure: 6.5, nomCurrent: 45, nomRPM: 2950,
    degradationRate: 0.025, initHealth: 52,
  },
  {
    id: 'MTR-C1-008', name: 'Induction Motor C1', type: 'motor',
    plant: 'Plant C', line: 'Line 1', model: 'Siemens SIMOTICS GP', manufacturer: 'Siemens',
    serialNumber: 'SIE-2021-33017', technician: 'Amit Patel', criticality: 6.5,
    nomVibration: 1.5, nomTemp: 65, nomPressure: 1.0, nomCurrent: 62, nomRPM: 1450,
    degradationRate: 0.012, initHealth: 72,
  },
  {
    id: 'CNV-D4-022', name: 'Conveyor Belt D4', type: 'conveyor',
    plant: 'Plant D', line: 'Line 4', model: 'Fenner Dunlop HD-1200', manufacturer: 'Fenner',
    serialNumber: 'FEN-2020-71654', technician: 'Suresh Nair', criticality: 7.1,
    nomVibration: 2.1, nomTemp: 55, nomPressure: 1.5, nomCurrent: 38, nomRPM: 720,
    degradationRate: 0.018, initHealth: 65,
  },
  {
    id: 'GEN-A1-003', name: 'Diesel Generator A1', type: 'generator',
    plant: 'Plant A', line: 'Line 1', model: 'Cummins C550D5', manufacturer: 'Cummins',
    serialNumber: 'CUM-2018-29841', technician: 'Rahul Singh', criticality: 9.8,
    nomVibration: 3.2, nomTemp: 85, nomPressure: 4.2, nomCurrent: 220, nomRPM: 1500,
    degradationRate: 0.03, initHealth: 85,
  },
  {
    id: 'TRB-B1-005', name: 'Steam Turbine B1', type: 'turbine',
    plant: 'Plant B', line: 'Line 1', model: 'GE Frame 5', manufacturer: 'GE',
    serialNumber: 'GE-2017-14792', technician: 'Vikram Mehta', criticality: 10.0,
    nomVibration: 1.8, nomTemp: 320, nomPressure: 42, nomCurrent: 480, nomRPM: 3000,
    degradationRate: 0.02, initHealth: 44,
  },
  {
    id: 'HYD-C3-011', name: 'Hydraulic Press C3', type: 'motor',
    plant: 'Plant C', line: 'Line 3', model: 'Parker P2000', manufacturer: 'Parker Hannifin',
    serialNumber: 'PHN-2022-65329', technician: 'Deepa Menon', criticality: 6.9,
    nomVibration: 2.5, nomTemp: 58, nomPressure: 180, nomCurrent: 75, nomRPM: 1750,
    degradationRate: 0.015, initHealth: 78,
  },
  {
    id: 'VLV-D2-019', name: 'Control Valve D2', type: 'valve',
    plant: 'Plant D', line: 'Line 2', model: 'Emerson Fisher 8580', manufacturer: 'Emerson',
    serialNumber: 'EMR-2021-52847', technician: 'Kiran Rao', criticality: 5.5,
    nomVibration: 0.8, nomTemp: 45, nomPressure: 12, nomCurrent: 12, nomRPM: 0,
    degradationRate: 0.008, initHealth: 91,
  },
  {
    id: 'HVC-A2-007', name: 'HVAC Unit A2', type: 'hvac',
    plant: 'Plant A', line: 'Line 2', model: 'Trane CGAM-100', manufacturer: 'Trane',
    serialNumber: 'TRN-2020-87412', technician: 'Anita Gupta', criticality: 5.8,
    nomVibration: 1.2, nomTemp: 42, nomPressure: 3.5, nomCurrent: 28, nomRPM: 960,
    degradationRate: 0.01, initHealth: 88,
  },
  {
    id: 'PMP-C2-031', name: 'Water Pump C2', type: 'pump',
    plant: 'Plant C', line: 'Line 2', model: 'Grundfos CR32-4', manufacturer: 'Grundfos',
    serialNumber: 'GRF-2022-44103', technician: 'Priya Sharma', criticality: 7.2,
    nomVibration: 1.6, nomTemp: 62, nomPressure: 8.8, nomCurrent: 32, nomRPM: 2900,
    degradationRate: 0.012, initHealth: 60,
  },
  {
    id: 'MTR-B3-016', name: 'Drive Motor B3', type: 'motor',
    plant: 'Plant B', line: 'Line 3', model: 'ABB M3BP 280', manufacturer: 'ABB',
    serialNumber: 'ABB-2019-36721', technician: 'Amit Patel', criticality: 7.4,
    nomVibration: 1.7, nomTemp: 70, nomPressure: 1.0, nomCurrent: 110, nomRPM: 1460,
    degradationRate: 0.018, initHealth: 55,
  },
  {
    id: 'CMP-D1-042', name: 'Air Compressor D1', type: 'compressor',
    plant: 'Plant D', line: 'Line 1', model: 'Ingersoll Rand R110', manufacturer: 'Ingersoll Rand',
    serialNumber: 'IR-2021-77954', technician: 'Rajesh Kumar', criticality: 8.1,
    nomVibration: 2.4, nomTemp: 74, nomPressure: 10.5, nomCurrent: 185, nomRPM: 1470,
    degradationRate: 0.028, initHealth: 69,
  },
];

// ─── Thresholds (static per asset) ───────────────────────────────────────────
function buildThresholds(def: AssetDef): AssetThresholds {
  const f = (nom: number, warnMul: number, critMul: number) => ({
    min: 0,
    warningMin: nom * 0.5,
    warningMax: nom * warnMul,
    max: nom * critMul,
  });
  return {
    vibration: f(def.nomVibration, 1.5, 2.2),
    temperature: f(def.nomTemp, 1.18, 1.40),
    pressure: def.type === 'valve'
      ? { min: 0, warningMin: def.nomPressure * 0.7, warningMax: def.nomPressure * 1.2, max: def.nomPressure * 1.5 }
      : f(def.nomPressure, 1.15, 1.35),
    current: f(def.nomCurrent, 1.15, 1.35),
    rpm: { min: 0, warningMin: def.nomRPM * 0.88, warningMax: def.nomRPM * 1.06, max: def.nomRPM * 1.12 },
  };
}

// ─── Per-asset live state (persists across ticks) ─────────────────────────────
interface LiveState {
  health: number;          // 0-100, degrades slowly
  vibration: number;
  temperature: number;
  pressure: number;
  current: number;
  rpm: number;
  oilLevel: number;
  voltage: number;
  powerFactor: number;
  alerts: AssetAlert[];    // persistent alert list
  sensorHistory: SensorReading[];
  operatingHours: number;
}

const liveStates = new Map<string, LiveState>();
let alertSeq = 1000;

function makeAlertId() { return `ALT-${alertSeq++}`; }

/** Initialise live state from catalogue def */
function initState(def: AssetDef): LiveState {
  const h = def.initHealth;
  const deg = (100 - h) / 100;
  return {
    health: h,
    vibration: def.nomVibration * (1 + deg * 0.7),
    temperature: def.nomTemp * (1 + deg * 0.25),
    pressure: def.nomPressure * (1 + deg * 0.08),
    current: def.nomCurrent * (1 + deg * 0.15),
    rpm: def.nomRPM > 0 ? def.nomRPM * (1 - deg * 0.05) : 0,
    oilLevel: clamp(100 - deg * 60, 10, 100),
    voltage: 400 + (Math.random() - 0.5) * 8,
    powerFactor: clamp(0.95 - deg * 0.08, 0.70, 0.99),
    alerts: [],
    sensorHistory: [],
    operatingHours: randInt(2000, 50000),
  };
}

function initAllStates() {
  for (const def of CATALOGUE) {
    liveStates.set(def.id, initState(def));
  }
}
initAllStates();

// ─── Tick: nudge each sensor by a tiny fraction ────────────────────────────────
const NOISE_FRAC = 0.008;  // ±0.8 % per tick – very subtle drift

function tickState(def: AssetDef, state: LiveState): void {
  // Extremely slow health degradation per tick (15 s tick → ~100 ticks/day)
  const ticksPerDay = (86400_000 / UPDATE_INTERVAL_MS);
  state.health = clamp(state.health - def.degradationRate / ticksPerDay, 0, 100);

  // Sensor drift – small nudge around the current value
  state.vibration   = clamp(nudge(state.vibration,   NOISE_FRAC), 0.1, 25);
  state.temperature = clamp(nudge(state.temperature, NOISE_FRAC), 15, 500);
  state.pressure    = clamp(nudge(state.pressure,    NOISE_FRAC * 0.5), 0.1, 300);
  state.current     = clamp(nudge(state.current,     NOISE_FRAC), 0, 600);
  if (def.nomRPM > 0)
    state.rpm       = clamp(nudge(state.rpm, NOISE_FRAC * 0.5), def.nomRPM * 0.85, def.nomRPM * 1.08);
  state.oilLevel    = clamp(nudge(state.oilLevel, 0.002), 5, 100);
  state.voltage     = clamp(nudge(state.voltage, 0.003), 380, 420);
  state.powerFactor = clamp(nudge(state.powerFactor, 0.003), 0.65, 0.99);

  state.operatingHours += UPDATE_INTERVAL_MS / 3_600_000;

  // Append to history (keep last 48 points = 12 hours @ 15 s)
  const reading: SensorReading = {
    timestamp: Date.now(),
    vibration: state.vibration,
    temperature: state.temperature,
    pressure: state.pressure,
    current: state.current,
    rpm: state.rpm,
    oilLevel: state.oilLevel,
    humidity: randBetween(38, 72),
    voltage: state.voltage,
    powerFactor: state.powerFactor,
  };
  state.sensorHistory.push(reading);
  if (state.sensorHistory.length > 48) state.sensorHistory.shift();

  // Regenerate alerts based on current readings
  syncAlerts(def, state);
}

// ─── Alert synchronisation ─────────────────────────────────────────────────────
const ALERT_TEMPLATES: Record<string, { type: string; message: string }> = {
  vibration_warn: { type: 'High Vibration', message: 'Vibration level approaching critical threshold – bearing inspection recommended' },
  vibration_crit: { type: 'Critical Vibration', message: 'Vibration exceeds safe limit – immediate bearing assessment required' },
  temp_warn:      { type: 'Elevated Temperature', message: 'Operating temperature elevated above normal range – check cooling system' },
  temp_crit:      { type: 'Overheating Alert', message: 'Temperature exceeds critical limit – risk of thermal damage' },
  current_warn:   { type: 'Overcurrent Warning', message: 'Current draw elevated – possible mechanical overload or winding issue' },
  current_crit:   { type: 'Overcurrent Critical', message: 'Current exceeds rated capacity – motor overload protection may activate' },
  ai_pred_crit:   { type: 'AI Failure Prediction', message: 'AI model predicts failure within 48 hours based on degradation pattern' },
  ai_pred_warn:   { type: 'AI Risk Warning', message: 'AI model detects accelerating degradation – schedule maintenance soon' },
};

function syncAlerts(def: AssetDef, state: LiveState): void {
  const thr = buildThresholds(def);
  const needed: Array<{ key: string; sev: Severity; sensor: string }> = [];

  if (state.vibration > thr.vibration.max)
    needed.push({ key: 'vibration_crit', sev: 'critical', sensor: 'Vibration' });
  else if (state.vibration > thr.vibration.warningMax)
    needed.push({ key: 'vibration_warn', sev: 'warning', sensor: 'Vibration' });

  if (state.temperature > thr.temperature.max)
    needed.push({ key: 'temp_crit', sev: 'critical', sensor: 'Temperature' });
  else if (state.temperature > thr.temperature.warningMax)
    needed.push({ key: 'temp_warn', sev: 'warning', sensor: 'Temperature' });

  if (state.current > thr.current.max)
    needed.push({ key: 'current_crit', sev: 'critical', sensor: 'Current' });
  else if (state.current > thr.current.warningMax)
    needed.push({ key: 'current_warn', sev: 'warning', sensor: 'Current' });

  if (state.health < 35)
    needed.push({ key: 'ai_pred_crit', sev: 'critical', sensor: 'AI Model' });
  else if (state.health < 55)
    needed.push({ key: 'ai_pred_warn', sev: 'warning', sensor: 'AI Model' });

  // Keep existing alerts that are still needed; add new ones; remove stale
  const existingKeys = new Set(state.alerts.map(a => a.type));
  const neededKeys   = new Set(needed.map(n => ALERT_TEMPLATES[n.key].type));

  // Remove stale
  state.alerts = state.alerts.filter(a => neededKeys.has(a.type));

  // Add new
  for (const n of needed) {
    const tmpl = ALERT_TEMPLATES[n.key];
    if (!existingKeys.has(tmpl.type)) {
      state.alerts.push({
        id: makeAlertId(),
        assetId: def.id,
        assetName: def.name,
        severity: n.sev,
        type: tmpl.type,
        message: tmpl.message,
        timestamp: Date.now(),
        status: 'active',
        confidence: randInt(82, 97),
        sensorTrigger: n.sensor,
      });
    }
  }
}

// ─── AI Prediction (deterministic from health) ────────────────────────────────
const FAILURE_MODES: Record<AssetType, string[]> = {
  compressor: ['Bearing Fatigue', 'Valve Failure', 'Seal Degradation', 'Motor Overload'],
  pump:       ['Impeller Wear', 'Mechanical Seal Leak', 'Cavitation Damage', 'Bearing Failure'],
  motor:      ['Winding Insulation Breakdown', 'Bearing Wear', 'Rotor Imbalance', 'Overheating'],
  conveyor:   ['Belt Misalignment', 'Roller Failure', 'Drive Chain Wear', 'Belt Splice Failure'],
  generator:  ['Alternator Winding Fault', 'Engine Bearing Wear', 'Fuel Injector Failure', 'Cooling System Failure'],
  turbine:    ['Blade Erosion', 'Bearing Degradation', 'Seal Deterioration', 'Governor Failure'],
  valve:      ['Actuator Failure', 'Seat Erosion', 'Stem Packing Leak', 'Positioner Drift'],
  hvac:       ['Compressor Failure', 'Refrigerant Leak', 'Condenser Fouling', 'Blower Motor Failure'],
};

const ROOT_CAUSES: Record<AssetType, string[]> = {
  compressor: ['Inadequate lubrication causing bearing stress', 'Excessive thermal cycling', 'Coolant contamination'],
  pump:       ['Cavitation erosion from flow restrictions', 'Shaft misalignment', 'Fluid contamination'],
  motor:      ['Voltage imbalance across phases', 'Prolonged overloading', 'Inadequate ventilation'],
  conveyor:   ['Overloading beyond rated capacity', 'Structural misalignment', 'Lubrication point failure'],
  generator:  ['Cumulative high-cycle fatigue', 'Fuel quality degradation', 'Thermal expansion stress'],
  turbine:    ['Particulate erosion of blade surfaces', 'Thermal cycling fatigue', 'Lubricant oxidation'],
  valve:      ['Particulate wear on seating surfaces', 'Chemical attack on seals', 'Actuator spring fatigue'],
  hvac:       ['Filter fouling reducing airflow', 'Refrigerant slow leak', 'Bearing lubricant breakdown'],
};

function buildAIPrediction(def: AssetDef, state: LiveState): AIPrediction {
  const h = state.health;
  const failProb = clamp(Math.round(100 - h), 0, 100);
  const rul = h > 80 ? randBetween(800, 2000)
            : h > 60 ? randBetween(200, 800)
            : h > 40 ? randBetween(48,  200)
            : h > 20 ? randBetween(6,   48)
                     : randBetween(1,   6);
  const modeIdx = Math.min(Math.floor((100 - h) / 25), FAILURE_MODES[def.type].length - 1);
  const recs: AIRecommendation[] = h < 40
    ? [
        { id: 'r1', step: 1, action: 'Schedule emergency inspection immediately', priority: 'immediate', estimatedTime: '2h', estimatedCost: 500, impact: 'Prevent catastrophic failure' },
        { id: 'r2', step: 2, action: `Replace ${FAILURE_MODES[def.type][modeIdx].split(' ')[0]} assembly`, priority: 'immediate', estimatedTime: '4–6h', estimatedCost: 1800, impact: 'Restore safe operating condition' },
        { id: 'r3', step: 3, action: 'Verify alignment and rebalance rotating components', priority: 'high', estimatedTime: '2h', estimatedCost: 400, impact: 'Prevent recurrence' },
        { id: 'r4', step: 4, action: 'Update CMMS maintenance interval based on findings', priority: 'medium', estimatedTime: '0.5h', estimatedCost: 0, impact: 'Optimise future schedule' },
      ]
    : h < 65
      ? [
          { id: 'r1', step: 1, action: `Schedule preventive maintenance within 7 days`, priority: 'high', estimatedTime: '3h', estimatedCost: 800, impact: 'Avoid unplanned downtime' },
          { id: 'r2', step: 2, action: 'Check lubrication levels and replace if degraded', priority: 'high', estimatedTime: '1h', estimatedCost: 150, impact: 'Extend component life by 20%' },
          { id: 'r3', step: 3, action: 'Inspect seals and replace worn components', priority: 'medium', estimatedTime: '2h', estimatedCost: 450, impact: 'Prevent secondary failures' },
        ]
      : [
          { id: 'r1', step: 1, action: 'Continue monitoring – next scheduled inspection on track', priority: 'low', estimatedTime: '1h', estimatedCost: 200, impact: 'Maintain optimal performance' },
          { id: 'r2', step: 2, action: 'Verify sensor calibration at next PM cycle', priority: 'low', estimatedTime: '0.5h', estimatedCost: 80, impact: 'Ensure data accuracy' },
        ];

  return {
    failureMode: FAILURE_MODES[def.type][modeIdx],
    failureProbability: failProb,
    rul: Math.round(rul),
    confidence: randInt(86, 97),
    rootCauses: ROOT_CAUSES[def.type].slice(0, h < 50 ? 3 : 2),
    recommendations: recs,
    modelVersion: 'v3.4.1-ensemble',
    lastUpdated: Date.now(),
    anomalyScore: clamp(Math.round(100 - h), 0, 100),
    degradationTrend: h > 75 ? 'stable' : h > 50 ? 'gradual' : 'rapid',
  };
}

// ─── Maintenance history (static, generated once) ─────────────────────────────
const _maintHistory = new Map<string, MaintenanceRecord[]>();
function getMaintenanceHistory(id: string): MaintenanceRecord[] {
  if (!_maintHistory.has(id)) {
    const types = ['preventive', 'corrective', 'inspection'] as const;
    const parts  = [['Bearing set', 'Gasket kit'], ['Oil filter', 'Drive belt'], ['Seal kit'], ['Coupling', 'V-belt'], ['Filter', 'O-rings']];
    _maintHistory.set(id, Array.from({ length: randInt(4, 9) }, (_, i) => ({
      id: `MR-${1000 + i}`,
      date: new Date(Date.now() - randBetween(30, 400) * 86_400_000).toISOString().split('T')[0],
      type: types[randInt(0, 2)],
      technician: ['Rajesh Kumar', 'Priya Sharma', 'Amit Patel', 'Suresh Nair', 'Rahul Singh'][randInt(0, 4)],
      duration: Math.round(randBetween(1, 8) * 10) / 10,
      cost: randInt(300, 5500),
      notes: 'Routine maintenance completed. All parameters within specification after service.',
      partsReplaced: parts[randInt(0, 4)],
    })));
  }
  return _maintHistory.get(id)!;
}

// ─── Build a full Asset object from def + live state ──────────────────────────
function buildAsset(def: AssetDef, state: LiveState): Asset {
  const h = state.health;
  const severity: Severity = h < 40 ? 'critical' : h < 65 ? 'warning' : 'normal';
  const status: AssetStatus = h < 15 ? 'offline'
    : state.alerts.some(a => a.severity === 'critical') && Math.random() > 0.7
      ? 'maintenance' : 'running';
  const thr = buildThresholds(def);
  const aiPred = buildAIPrediction(def, state);
  const maintHist = getMaintenanceHistory(def.id);
  const lastMaint = maintHist.sort((a, b) => b.date.localeCompare(a.date))[0]?.date
    ?? '2024-06-01';
  const nextMaint = new Date(Date.now() + randBetween(14, 60) * 86_400_000).toISOString().split('T')[0];

  const sensors: SensorReading = {
    timestamp: Date.now(),
    vibration:   state.vibration,
    temperature: state.temperature,
    pressure:    state.pressure,
    current:     state.current,
    rpm:         state.rpm,
    oilLevel:    state.oilLevel,
    humidity:    randBetween(38, 72),
    voltage:     state.voltage,
    powerFactor: state.powerFactor,
  };

  return {
    id: def.id,
    name: def.name,
    type: def.type,
    location: `${def.plant} / ${def.line}`,
    plant: def.plant,
    line: def.line,
    model: def.model,
    manufacturer: def.manufacturer,
    serialNumber: def.serialNumber,
    installDate: '2019-03-15',
    lastMaintenance: lastMaint,
    nextScheduledMaintenance: nextMaint,
    technician: def.technician,
    criticality: def.criticality,
    healthScore: Math.round(h),
    failureProbability: aiPred.failureProbability,
    rul: aiPred.rul,
    severity,
    status,
    sensors,
    sensorHistory: [...state.sensorHistory],
    thresholds: thr,
    aiPrediction: aiPred,
    degradationRate: def.degradationRate,
    efficiency: clamp(Math.round(h * 0.85 + 5), 40, 100),
    oee: clamp(Math.round(h * 0.78 + 8), 40, 100),
    operatingHours: Math.round(state.operatingHours),
    maintenanceHistory: maintHist,
    totalMaintenanceCost: maintHist.reduce((s, m) => s + m.cost, 0),
    activeAlerts: [...state.alerts],
  };
}

// ─── Work orders (regenerated per tick but kept stable via seeding) ────────────
let _woCache: WorkOrder[] = [];
let _woLastBuild = 0;
const WO_STABLE_MS = 60_000; // re-build work orders only every 60 s

function buildWorkOrders(assets: Asset[]): WorkOrder[] {
  if (Date.now() - _woLastBuild < WO_STABLE_MS) return _woCache;
  _woLastBuild = Date.now();
  let seq = 1;
  const statuses: WorkOrder['status'][] = ['pending', 'in-progress', 'completed', 'pending'];
  const wos: WorkOrder[] = [];
  for (const asset of assets) {
    if (asset.severity === 'normal' && Math.random() > 0.5) continue;
    const s = asset.severity === 'critical' ? 'pending'
            : asset.severity === 'warning' ? statuses[randInt(0, 1)]
            : statuses[randInt(0, 3)];
    wos.push({
      id: `WO-${String(seq++).padStart(4, '0')}`,
      assetId: asset.id,
      assetName: asset.name,
      title: `${asset.severity === 'critical' ? 'Emergency' : 'Scheduled'} Maintenance – ${asset.name}`,
      description: asset.aiPrediction.recommendations[0]?.action ?? 'Perform routine inspection and lubrication',
      priority: asset.severity === 'critical' ? 'critical' : asset.severity === 'warning' ? 'high' : 'medium',
      status: s,
      assignedTo: asset.technician,
      createdAt: Date.now() - randBetween(1, 72) * 3_600_000,
      dueDate: Date.now() + randBetween(1, 14) * 86_400_000,
      completedAt: s === 'completed' ? Date.now() - randBetween(1, 24) * 3_600_000 : undefined,
      estimatedHours: Math.round(randBetween(1, 8) * 10) / 10,
      actualHours: s === 'completed' ? Math.round(randBetween(1, 10) * 10) / 10 : undefined,
      estimatedCost: randInt(600, 7500),
      actualCost: s === 'completed' ? randInt(500, 9000) : undefined,
      partsRequired: ['Bearing Kit', 'Gasket Set', 'Lubricant 5L', 'Filter Element'].slice(0, randInt(1, 4)),
      notes: '',
      type: asset.severity === 'critical' ? 'corrective' : asset.severity === 'warning' ? 'predictive' : 'preventive',
    });
  }
  _woCache = wos.slice(0, 14);
  return _woCache;
}

// ─── Fleet Insights (stable, refreshed every 60 s) ─────────────────────────────
let _insightCache: FleetInsight[] = [];
let _insightLastBuild = 0;

function buildFleetInsights(assets: Asset[]): FleetInsight[] {
  if (Date.now() - _insightLastBuild < WO_STABLE_MS) return _insightCache;
  _insightLastBuild = Date.now();
  _insightCache = [
    {
      id: 'FI-001', type: 'pattern', severity: 'warning',
      title: 'Cross-Plant Vibration Pattern Detected',
      description: 'Ensemble model identifies correlated vibration anomalies across 3 compressors suggesting a common supplier batch defect in Q4 bearing procurement.',
      affectedAssets: assets.filter(a => a.type === 'compressor').map(a => a.id),
      confidence: 87, potentialSavings: 45_000,
      action: 'Review bearing supplier batch – initiate proactive replacement programme',
      timestamp: Date.now() - 3_600_000,
    },
    {
      id: 'FI-002', type: 'optimization', severity: 'normal',
      title: 'Maintenance Window Optimisation',
      description: 'AI scheduler identified an opportunity to batch 4 maintenance tasks in a single 16-hour window, saving an estimated 12 production hours next month.',
      affectedAssets: assets.slice(0, 4).map(a => a.id),
      confidence: 94, potentialSavings: 28_000,
      action: 'Accept AI-recommended maintenance window: 15–16 Mar, 22:00–14:00',
      timestamp: Date.now() - 7_200_000,
    },
    {
      id: 'FI-003', type: 'prediction', severity: 'critical',
      title: 'Cascade Failure Risk – Plant B',
      description: 'Steam Turbine B1 degradation trajectory shows 73% probability of cascade failure affecting downstream pumps if remedial action is not taken within 48 hours.',
      affectedAssets: ['TRB-B1-005', 'PMP-B2-015', 'PMP-C2-031'],
      confidence: 91, potentialSavings: 120_000,
      action: 'Prioritise Turbine B1 maintenance this shift to prevent cascade event',
      timestamp: Date.now() - 900_000,
    },
    {
      id: 'FI-004', type: 'anomaly', severity: 'warning',
      title: 'Seasonal Thermal Stress – Plant C',
      description: 'Historical analysis shows 18% higher failure rate in Q1 due to ambient temperature drops. Proactive insulation checks recommended for Plant C assets.',
      affectedAssets: assets.filter(a => a.plant === 'Plant C').map(a => a.id),
      confidence: 79, potentialSavings: 15_000,
      action: 'Schedule cold-weather inspection protocol for Plant C before end of week',
      timestamp: Date.now() - 14_400_000,
    },
  ];
  return _insightCache;
}

// ─── System metrics ────────────────────────────────────────────────────────────
function buildSystemMetrics(assets: Asset[]): SystemMetrics {
  const allAlerts = assets.flatMap(a => a.activeAlerts);
  return {
    overallHealth: Math.round(assets.reduce((s, a) => s + a.healthScore, 0) / assets.length),
    totalAssets: assets.length,
    assetsRunning: assets.filter(a => a.status === 'running').length,
    assetsInMaintenance: assets.filter(a => a.status === 'maintenance').length,
    assetsOffline: assets.filter(a => a.status === 'offline').length,
    criticalAlerts: allAlerts.filter(a => a.severity === 'critical').length,
    warningAlerts:  allAlerts.filter(a => a.severity === 'warning').length,
    activeWorkOrders: _woCache.filter(w => w.status === 'pending' || w.status === 'in-progress').length || 8,
    mtbf: 847,   // stable demo value
    mttr: 4.2,
    oee: Math.round(assets.reduce((s, a) => s + a.oee, 0) / assets.length),
    downtimeRisk: assets.filter(a => a.severity === 'critical').length * 12
                + assets.filter(a => a.severity === 'warning').length * 4,
    costSavingsThisMonth: 67_400,  // stable demo value
    predictionsAccuracy: 96.4,
    assetsAtRisk: assets.filter(a => a.severity !== 'normal').length,
    maintenanceComplianceRate: 88,
  };
}

// ─── Public state ─────────────────────────────────────────────────────────────
export interface SimulationState {
  assets: Asset[];
  workOrders: WorkOrder[];
  systemMetrics: SystemMetrics;
  fleetInsights: FleetInsight[];
  lastUpdated: number;
}

function buildState(): SimulationState {
  const assets = CATALOGUE.map(def => buildAsset(def, liveStates.get(def.id)!));
  return {
    assets,
    workOrders:    buildWorkOrders(assets),
    systemMetrics: buildSystemMetrics(assets),
    fleetInsights: buildFleetInsights(assets),
    lastUpdated:   Date.now(),
  };
}

// Initialise once, then update on interval
let _current: SimulationState = buildState();
const _subs = new Set<() => void>();

export function getSimulationState(): SimulationState { return _current; }

export function subscribeToSimulation(cb: () => void): () => void {
  _subs.add(cb);
  return () => _subs.delete(cb);
}

// Scheduled tick
setInterval(() => {
  // Advance each asset's live state
  for (const def of CATALOGUE) {
    const state = liveStates.get(def.id)!;
    tickState(def, state);
  }
  _current = buildState();
  _subs.forEach(cb => cb());
}, UPDATE_INTERVAL_MS);
