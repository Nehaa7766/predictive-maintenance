// Core Types for Predictive Maintenance Application

export type AssetType = 'compressor' | 'pump' | 'motor' | 'conveyor' | 'generator' | 'turbine' | 'valve' | 'hvac';
export type Severity = 'critical' | 'warning' | 'normal';
export type AssetStatus = 'running' | 'maintenance' | 'offline' | 'idle';
export type AlertStatus = 'active' | 'acknowledged' | 'resolved';
export type WorkOrderStatus = 'pending' | 'in-progress' | 'completed' | 'cancelled';
export type WorkOrderPriority = 'critical' | 'high' | 'medium' | 'low';

export interface SensorReading {
  timestamp: number;
  vibration: number;     // mm/s
  temperature: number;   // °C
  pressure: number;      // bar
  current: number;       // Amperes
  rpm: number;           // RPM
  oilLevel: number;      // %
  humidity: number;      // %
  voltage: number;       // V
  powerFactor: number;   // 0-1
}

export interface SensorThreshold {
  min: number;
  max: number;
  warningMin: number;
  warningMax: number;
}

export interface AssetThresholds {
  vibration: SensorThreshold;
  temperature: SensorThreshold;
  pressure: SensorThreshold;
  current: SensorThreshold;
  rpm: SensorThreshold;
}

export interface AIPrediction {
  failureMode: string;
  failureProbability: number;
  rul: number;                 // hours remaining
  confidence: number;          // 0-100
  rootCauses: string[];
  recommendations: AIRecommendation[];
  modelVersion: string;
  lastUpdated: number;
  anomalyScore: number;        // 0-100
  degradationTrend: 'stable' | 'gradual' | 'rapid';
}

export interface AIRecommendation {
  id: string;
  step: number;
  action: string;
  priority: 'immediate' | 'high' | 'medium' | 'low';
  estimatedTime: string;
  estimatedCost: number;
  impact: string;
}

export interface AssetAlert {
  id: string;
  assetId: string;
  assetName: string;
  severity: Severity;
  type: string;
  message: string;
  timestamp: number;
  status: AlertStatus;
  confidence: number;
  sensorTrigger: string;
  acknowledgedBy?: string;
  resolvedAt?: number;
}

export interface MaintenanceRecord {
  id: string;
  date: string;
  type: 'preventive' | 'corrective' | 'predictive' | 'inspection';
  technician: string;
  duration: number;   // hours
  cost: number;
  notes: string;
  partsReplaced: string[];
}

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  location: string;
  plant: string;
  line: string;
  model: string;
  manufacturer: string;
  serialNumber: string;
  installDate: string;
  lastMaintenance: string;
  nextScheduledMaintenance: string;
  technician: string;
  criticality: number;        // 1-10

  // Current state
  healthScore: number;        // 0-100
  failureProbability: number; // 0-100
  rul: number;                // hours
  severity: Severity;
  status: AssetStatus;

  // Sensor data
  sensors: SensorReading;
  sensorHistory: SensorReading[];
  thresholds: AssetThresholds;

  // AI data
  aiPrediction: AIPrediction;
  degradationRate: number;    // health points per day

  // Operational data
  operatingHours: number;
  efficiency: number;         // 0-100
  oee: number;               // Overall Equipment Effectiveness 0-100

  // Maintenance history
  maintenanceHistory: MaintenanceRecord[];
  totalMaintenanceCost: number;

  // Alerts
  activeAlerts: AssetAlert[];
}

export interface WorkOrder {
  id: string;
  assetId: string;
  assetName: string;
  title: string;
  description: string;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;
  assignedTo: string;
  createdAt: number;
  dueDate: number;
  completedAt?: number;
  estimatedHours: number;
  actualHours?: number;
  estimatedCost: number;
  actualCost?: number;
  partsRequired: string[];
  notes: string;
  type: 'preventive' | 'corrective' | 'predictive';
}

export interface SystemMetrics {
  overallHealth: number;
  totalAssets: number;
  assetsRunning: number;
  assetsInMaintenance: number;
  assetsOffline: number;
  criticalAlerts: number;
  warningAlerts: number;
  activeWorkOrders: number;
  mtbf: number;             // Mean Time Between Failures (hours)
  mttr: number;             // Mean Time To Repair (hours)
  oee: number;              // Overall Equipment Effectiveness
  downtimeRisk: number;     // estimated hours at risk
  costSavingsThisMonth: number;
  predictionsAccuracy: number;
  assetsAtRisk: number;
  maintenanceComplianceRate: number;
}

export interface FleetInsight {
  id: string;
  type: 'anomaly' | 'prediction' | 'optimization' | 'pattern';
  severity: Severity;
  title: string;
  description: string;
  affectedAssets: string[];
  confidence: number;
  potentialSavings?: number;
  action: string;
  timestamp: number;
}
