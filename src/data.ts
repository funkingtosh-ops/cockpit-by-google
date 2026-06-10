import { MarketData } from './types';

export const mockData: MarketData = {
  status: { api: true, feed: true, watchlist: 100 },
  window: 'NYSE OPEN',
  openValue: 170065,
  macro: [
    { asset: 'Ouro (XAUUSD)', value: 2040.50, intensity: 'RUÍDO', impact: 'neutral', trend: 'up' },
    { asset: 'WTI Crude', value: 82.30, intensity: 'LEVE', impact: 'bullish', trend: 'up' },
    { asset: 'DXY', value: 104.20, intensity: 'FORTE', impact: 'bearish', trend: 'up' }
  ],
  foreign: {
    status: 'Apoiando BR',
    assets: [
      { ticker: 'EWZ', change: 1.2 },
      { ticker: 'PBR', change: 0.8 },
      { ticker: 'VALE', change: -0.2 },
      { ticker: 'ITUB', change: 1.5 },
    ]
  },
  veto: {
    wdo: { value: 5.042, change: -0.5, status: 'Correl. Inversa (Apoia)', vetoActive: false },
    bcom: { value: 102.40, change: 0.4, status: 'Sustentação Média', vetoActive: false }
  },
  di: {
    status: 'Alívio (Sem Veto)',
    vetoActive: false,
    contracts: [
      { ticker: 'DI1F28', rate: 10.25, change: -0.01 },
      { ticker: 'DI1F29', rate: 10.45, change: -0.02 },
      { ticker: 'DI1F30', rate: 10.60, change: -0.02 },
    ]
  },
  decision: {
    bias: 'COMPRA',
    score: 82,
    posture: 'AGRESSIVO',
    rationale: 'Estrangeiro Apoia + DI Alivia + WIN Barato',
    stop: 169500,
    current: 170200,
    target: 171000
  },
  technical: {
    momentum: 9, // out of 11
    volume: { multiplier: 1.6, status: 'CONFIRMA' },
    elliott: 'Onda 3 (Impulse)'
  }
};
