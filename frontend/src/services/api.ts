// API service layer for Iris Intelligence Lab

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api";

async function fetchJSON<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(errBody.detail || `API error: ${res.status}`);
  }
  return res.json();
}

// ── Dataset ──────────────────────────────────────────────────────────

import type {
  DatasetInfo,
  PaginatedRecords,
  QualityReport,
  CorrelationMatrix,
  ScatterPoint,
  DistributionPoint,
  AlgorithmInfo,
  ModelStatus,
  ModelComparison,
  PredictionResult,
  TrainRequest,
  PredictRequest,
} from "../types";

export const api = {
  // Dataset
  getDatasetInfo: () => fetchJSON<DatasetInfo>(`${API_BASE}/dataset/info`),

  getRecords: (page = 1, pageSize = 10, search?: string) => {
    const params = new URLSearchParams({ page: String(page), page_size: String(pageSize) });
    if (search) params.set("search", search);
    return fetchJSON<PaginatedRecords>(`${API_BASE}/dataset/records?${params}`);
  },

  getHead: (n = 5) => fetchJSON<Record<string, unknown>[]>(`${API_BASE}/dataset/head?n=${n}`),

  getQuality: () => fetchJSON<QualityReport>(`${API_BASE}/dataset/quality`),

  getStatistics: () => fetchJSON<Record<string, Record<string, number>>>(`${API_BASE}/dataset/statistics`),

  getCorrelation: () => fetchJSON<CorrelationMatrix>(`${API_BASE}/dataset/correlation`),

  getDistributions: () => fetchJSON<Record<string, DistributionPoint[]>>(`${API_BASE}/dataset/distributions`),

  getScatter: (x: string, y: string) =>
    fetchJSON<ScatterPoint[]>(`${API_BASE}/dataset/scatter?x=${encodeURIComponent(x)}&y=${encodeURIComponent(y)}`),

  getPairwise: () =>
    fetchJSON<{ pairs: { x_feature: string; y_feature: string; data: ScatterPoint[] }[] }>(
      `${API_BASE}/dataset/pairwise`
    ),

  downloadCSV: () => `${API_BASE}/dataset/download`,

  // Algorithms
  getAlgorithms: () => fetchJSON<AlgorithmInfo[]>(`${API_BASE}/algorithms`),

  // Models
  trainModel: (req: TrainRequest) =>
    fetchJSON<ModelStatus>(`${API_BASE}/models/train`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    }),

  trainAll: (testSize = 0.2, randomState = 42, cvFolds = 5) =>
    fetchJSON<Record<string, ModelStatus>>(
      `${API_BASE}/models/train-all?test_size=${testSize}&random_state=${randomState}&cv_folds=${cvFolds}`,
      { method: "POST" }
    ),

  getModelStatuses: () => fetchJSON<ModelStatus[]>(`${API_BASE}/models/status`),

  evaluateModel: (algorithm: string) => fetchJSON<ModelStatus>(`${API_BASE}/models/${algorithm}/evaluate`),

  compareModels: () => fetchJSON<ModelComparison>(`${API_BASE}/models/compare`),

  predict: (req: PredictRequest) =>
    fetchJSON<PredictionResult>(`${API_BASE}/models/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req),
    }),
};
