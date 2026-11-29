// Types for Iris Intelligence Lab

export interface DatasetInfo {
  n_rows: number;
  n_features: number;
  feature_names: string[];
  target_names: string[];
  species_counts: Record<string, number>;
  dtypes: Record<string, string>;
  description: string;
  feature_descriptions: Record<string, string>;
}

export interface DatasetRecord {
  id: number;
  "sepal length (cm)": number;
  "sepal width (cm)": number;
  "petal length (cm)": number;
  "petal width (cm)": number;
  species: string;
}

export interface PaginatedRecords {
  records: DatasetRecord[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface QualityReport {
  missing_values: Record<string, number>;
  total_missing: number;
  duplicate_rows: number;
  total_rows: number;
}

export interface FeatureStatistics {
  count: number;
  mean: number;
  std: number;
  min: number;
  "25%": number;
  "50%": number;
  "75%": number;
  max: number;
  median: number;
}

export interface CorrelationMatrix {
  features: string[];
  matrix: number[][];
}

export interface ScatterPoint {
  x: number;
  y: number;
  species: string;
}

export interface DistributionPoint {
  value: number;
  species: string;
}

export interface AlgorithmInfo {
  algorithm: string;
  label: string;
  default_params: Record<string, unknown>;
  needs_scaling: boolean;
  is_trained: boolean;
  how_it_works: string;
  strengths: string;
  limitations: string;
}

export interface ClassificationReportEntry {
  precision: number;
  recall: number;
  "f1-score": number;
  support: number;
}

export interface ModelStatus {
  algorithm: string;
  label?: string;
  status: string;
  params?: Record<string, unknown>;
  test_size?: number;
  random_state?: number;
  accuracy?: number;
  precision?: number;
  recall?: number;
  f1?: number;
  confusion_matrix?: number[][];
  classification_report?: Record<string, ClassificationReportEntry | number>;
  cross_val_scores?: number[];
  cross_val_mean?: number;
  cross_val_std?: number;
  feature_importance?: FeatureImportance[];
  training_time?: number;
  y_test?: number[];
  y_pred?: number[];
  target_names?: string[];
}

export interface FeatureImportance {
  feature: string;
  importance: number;
}

export interface ModelComparison {
  models: ComparisonEntry[];
  best_model: string;
  best_model_label: string;
  best_accuracy: number;
}

export interface ComparisonEntry {
  algorithm: string;
  label: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  cross_val_mean: number;
  cross_val_std: number;
  training_time: number;
}

export interface PredictionResult {
  predicted_class: number;
  predicted_species: string;
  probabilities: Record<string, number> | null;
  confidence: number | null;
  explanation: string;
  algorithm: string;
  algorithm_label: string;
  input_features: Record<string, number>;
}

export interface PredictRequest {
  algorithm: string;
  sepal_length: number;
  sepal_width: number;
  petal_length: number;
  petal_width: number;
}

export interface TrainRequest {
  algorithm: string;
  params?: Record<string, unknown>;
  test_size?: number;
  random_state?: number;
  cv_folds?: number;
}

export type Page =
  | "overview"
  | "dataset"
  | "visualization"
  | "training"
  | "evaluation"
  | "prediction"
  | "explainability"
  | "about";
