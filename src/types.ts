export type DecisionBias = 'COMPRA' | 'VENDA' | 'NEUTRO';
export type RiskPosture = 'AGRESSIVO' | 'NORMAL' | 'DEFENSIVO' | 'BLOQUEADO';
export type Intensity = 'RUÍDO' | 'LEVE' | 'FORTE';
export type Impact = 'bullish' | 'bearish' | 'neutral';
export type Trend = 'up' | 'down' | 'neutral';

export interface MarketData {
  status: { api: boolean; feed: boolean; watchlist: number };
  window: string;
  openValue: number;
  macro: {
    asset: string;
    value: number;
    intensity: Intensity;
    impact: Impact;
    trend: Trend;
  }[];
  foreign: {
    status: string;
    assets: { ticker: string; change: number }[];
  };
  veto: {
    wdo: { value: number; change: number; status: string; vetoActive: boolean };
    bcom: { value: number; change: number; status: string; vetoActive: boolean };
  };
  di: {
    status: string;
    vetoActive: boolean;
    contracts: { ticker: string; rate: number; change: number }[];
  };
  decision: {
    bias: DecisionBias;
    score: number;
    posture: RiskPosture;
    rationale: string;
    stop: number;
    current: number;
    target: number;
  };
  technical: {
    momentum: number;
    volume: { multiplier: number; status: string };
    elliott: string;
  };
}
