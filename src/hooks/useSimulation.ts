import { useState, useEffect, useCallback } from 'react';
import { getSimulationState, subscribeToSimulation, SimulationState } from '@/lib/simulation';
import type { Asset, WorkOrder, SystemMetrics, FleetInsight } from '@/types';

// Main hook – returns full simulation state, updates every 3s
export function useSimulation(): SimulationState & { isLive: boolean } {
  const [state, setState] = useState<SimulationState>(getSimulationState);
  const [isLive, setIsLive] = useState(true);

  useEffect(() => {
    const unsub = subscribeToSimulation(() => {
      setState(getSimulationState());
    });
    return unsub;
  }, []);

  return { ...state, isLive };
}

// Hook for a single asset by ID
export function useAsset(assetId: string): { asset: Asset | null; isLive: boolean } {
  const [asset, setAsset] = useState<Asset | null>(() => {
    const state = getSimulationState();
    return state.assets.find(a => a.id === assetId) ?? null;
  });

  useEffect(() => {
    const update = () => {
      const state = getSimulationState();
      setAsset(state.assets.find(a => a.id === assetId) ?? null);
    };
    const unsub = subscribeToSimulation(update);
    return unsub;
  }, [assetId]);

  return { asset, isLive: true };
}

// Hook for system metrics only
export function useSystemMetrics(): { metrics: SystemMetrics; isLive: boolean } {
  const [metrics, setMetrics] = useState<SystemMetrics>(() => getSimulationState().systemMetrics);

  useEffect(() => {
    const unsub = subscribeToSimulation(() => {
      setMetrics(getSimulationState().systemMetrics);
    });
    return unsub;
  }, []);

  return { metrics, isLive: true };
}

// Hook for work orders
export function useWorkOrders(): { workOrders: WorkOrder[]; isLive: boolean } {
  const [workOrders, setWorkOrders] = useState<WorkOrder[]>(() => getSimulationState().workOrders);

  useEffect(() => {
    const unsub = subscribeToSimulation(() => {
      setWorkOrders(getSimulationState().workOrders);
    });
    return unsub;
  }, []);

  return { workOrders, isLive: true };
}

// Hook for fleet insights
export function useFleetInsights(): { insights: FleetInsight[]; isLive: boolean } {
  const [insights, setInsights] = useState<FleetInsight[]>(() => getSimulationState().fleetInsights);

  useEffect(() => {
    const unsub = subscribeToSimulation(() => {
      setInsights(getSimulationState().fleetInsights);
    });
    return unsub;
  }, []);

  return { insights, isLive: true };
}

// Hook for live sensor chart data (rolling window)
export function useLiveSensorChart(assetId: string, sensorKey: keyof import('@/types').SensorReading, maxPoints = 20) {
  const [data, setData] = useState<Array<{ time: string; value: number }>>([]);

  useEffect(() => {
    const update = () => {
      const state = getSimulationState();
      const asset = state.assets.find(a => a.id === assetId);
      if (!asset) return;
      const value = asset.sensors[sensorKey] as number;
      const time = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setData(prev => {
        const next = [...prev, { time, value: Math.round(value * 100) / 100 }];
        return next.length > maxPoints ? next.slice(-maxPoints) : next;
      });
    };
    update();
    const unsub = subscribeToSimulation(update);
    return unsub;
  }, [assetId, sensorKey, maxPoints]);

  return data;
}
