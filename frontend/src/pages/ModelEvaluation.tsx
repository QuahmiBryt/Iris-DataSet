import { useEffect, useState } from "react";
import {
  Award,
  Target,
  Crosshair,
  Scale,
  BarChart3,
  TrendingUp,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { api } from "../services/api";
import type {
  ModelStatus,
  ModelComparison,
  ClassificationReportEntry,
} from "../types";

const COMPARISON_COLORS = [
  "#3b82f6",
  "#8b5cf6",
  "#10b981",
  "#f59e0b",
  "#f43f5e",
];

const DARK_TOOLTIP_STYLE = {
  backgroundColor: "#1a1f35",
  border: "1px solid #1e293b",
  borderRadius: "8px",
  color: "#f1f5f9",
  fontSize: "0.85rem",
};

const formatPercent = (value?: number): string =>
  value !== undefined ? `${(value * 100).toFixed(1)}%` : "—";

const formatScore = (value?: number): string =>
  value !== undefined ? value.toFixed(4) : "—";

function ModelEvaluation() {
  const [modelStatuses, setModelStatuses] = useState<ModelStatus[]>([]);
  const [selectedAlgo, setSelectedAlgo] = useState<string>("");
  const [comparison, setComparison] = useState<ModelComparison | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    async function loadEvaluationData() {
      setLoading(true);
      try {
        const [statuses, comp] = await Promise.all([
          api.getModelStatuses(),
          api.compareModels().catch(() => null),
        ]);
        if (!active) return;

        setModelStatuses(statuses);
        setComparison(comp && comp.models?.length > 0 ? comp : null);

        const firstTrained = statuses.find((m) => m.status === "trained");
        if (firstTrained) {
          setSelectedAlgo(firstTrained.algorithm);
        }
      } catch {
        if (!active) return;
        setModelStatuses([]);
        setComparison(null);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadEvaluationData();
    return () => {
      active = false;
    };
  }, []);

  const trainedModels = modelStatuses.filter((m) => m.status === "trained");
  const selectedModel =
    trainedModels.find((m) => m.algorithm === selectedAlgo) ?? trainedModels[0];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 fade-in">
        <div className="spinner" />
        <p className="text-sm text-[var(--text-secondary)]">
          Loading model evaluation metrics...
        </p>
      </div>
    );
  }

  if (trainedModels.length === 0) {
    return (
      <div className="fade-in">
        <div className="page-header">
          <h2 className="flex items-center gap-3">
            <BarChart3 className="w-7 h-7 text-[var(--accent-blue)]" />
            Model Evaluation
          </h2>
          <p>
            Analyze classification performance, confusion matrices, and compare
            trained models.
          </p>
        </div>

        <div className="glass-card p-10 text-center flex flex-col items-center gap-3">
          <BarChart3 className="w-12 h-12 text-[var(--text-muted)]" />
          <h3 className="text-lg font-semibold">No Trained Models Found</h3>
          <p className="text-sm text-[var(--text-secondary)] max-w-md">
            Train at least one machine learning model in the Model Training page
            to view its evaluation metrics, confusion matrix, and comparison
            charts here.
          </p>
        </div>
      </div>
    );
  }

  const metricCards = [
    {
      label: "Accuracy",
      value: selectedModel.accuracy,
      explanation: "Correctly classified out of all predictions",
      icon: Award,
      color: "var(--accent-blue)",
    },
    {
      label: "Precision",
      value: selectedModel.precision,
      explanation: "Correct positive predictions out of all positive predictions",
      icon: Target,
      color: "var(--accent-violet)",
    },
    {
      label: "Recall",
      value: selectedModel.recall,
      explanation: "Correct positive predictions out of all actual positives",
      icon: Crosshair,
      color: "var(--accent-emerald)",
    },
    {
      label: "F1-Score",
      value: selectedModel.f1,
      explanation: "Harmonic mean of precision and recall",
      icon: Scale,
      color: "var(--accent-amber)",
    },
  ];

  const targetNames = selectedModel.target_names ?? [
    "setosa",
    "versicolor",
    "virginica",
  ];
  const confusionMatrix = selectedModel.confusion_matrix ?? [];
  const maxConfusionVal = Math.max(1, ...confusionMatrix.flat());

  const report = selectedModel.classification_report ?? {};
  const speciesKeys = targetNames.filter((name) => name in report);
  const summaryKeys = ["accuracy", "macro avg", "weighted avg"].filter(
    (key) => key in report
  );
  const totalSupport = speciesKeys.reduce((sum, key) => {
    const entry = report[key];
    return typeof entry === "object" && entry !== null
      ? sum + entry.support
      : sum;
  }, 0);

  const comparisonModels = comparison?.models ?? [];
  const bestAlgorithm =
    comparison?.best_model ??
    comparisonModels.reduce(
      (best, cur) => (cur.accuracy > best.accuracy ? cur : best),
      comparisonModels[0]
    )?.algorithm;

  return (
    <div className="fade-in flex flex-col gap-6">
      {/* Header + Model Selector */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="page-header mb-0">
          <h2 className="flex items-center gap-3">
            <BarChart3 className="w-7 h-7 text-[var(--accent-blue)]" />
            Model Evaluation
          </h2>
          <p>
            Detailed classification diagnostics and side-by-side model
            benchmarks.
          </p>
        </div>

        <div className="min-w-[260px]">
          <label
            htmlFor="model-select"
            className="block text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)] mb-1.5"
          >
            Select Trained Model
          </label>
          <select
            id="model-select"
            className="input-field"
            value={selectedModel.algorithm}
            onChange={(e) => setSelectedAlgo(e.target.value)}
          >
            {trainedModels.map((m) => (
              <option key={m.algorithm} value={m.algorithm}>
                {m.label ?? m.algorithm} ({formatPercent(m.accuracy)})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 1. Metric Cards */}
      <div className="grid-4">
        {metricCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="glass-card p-5 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[var(--text-secondary)]">
                  {card.label}
                </span>
                <Icon className="w-5 h-5" style={{ color: card.color }} />
              </div>
              <div className="text-3xl font-bold tracking-tight">
                {formatPercent(card.value)}
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {card.explanation}
              </p>
            </div>
          );
        })}
      </div>

      {/* 2. Confusion Matrix & 3. Classification Report */}
      <div className="grid-2">
        {/* Confusion Matrix */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold">Confusion Matrix</h3>
            <span className="text-xs text-[var(--text-muted)]">
              Rows: Actual · Columns: Predicted
            </span>
          </div>

          {confusionMatrix.length > 0 ? (
            <div
              className="grid gap-2 items-center"
              style={{
                gridTemplateColumns: `80px repeat(${targetNames.length}, 1fr)`,
              }}
            >
              {/* Header Row (Predicted) */}
              <div className="text-xs text-[var(--text-muted)] font-medium text-right pr-2">
                Actual \ Pred
              </div>
              {targetNames.map((name) => (
                <div
                  key={`pred-${name}`}
                  className="text-xs font-semibold text-center text-[var(--text-secondary)] capitalize py-1.5 truncate"
                >
                  {name}
                </div>
              ))}

              {/* Data Rows (Actual) */}
              {confusionMatrix.map((row, rowIdx) => (
                <div key={`row-${rowIdx}`} className="contents">
                  <div className="text-xs font-semibold text-right pr-2 text-[var(--text-secondary)] capitalize truncate">
                    {targetNames[rowIdx] ?? `Class ${rowIdx}`}
                  </div>
                  {row.map((val, colIdx) => {
                    const intensity = val / maxConfusionVal;
                    const isDiagonal = rowIdx === colIdx;
                    const bgColor = isDiagonal
                      ? `rgba(16, 185, 129, ${0.12 + intensity * 0.65})`
                      : val > 0
                        ? `rgba(244, 63, 94, ${0.15 + intensity * 0.55})`
                        : "rgba(30, 41, 59, 0.45)";

                    return (
                      <div
                        key={`cell-${rowIdx}-${colIdx}`}
                        className="rounded-lg py-4 px-2 text-center font-bold text-lg border border-[var(--border-color)] transition-transform hover:scale-[1.02]"
                        style={{ backgroundColor: bgColor }}
                        title={`Actual: ${targetNames[rowIdx]}, Predicted: ${targetNames[colIdx]} → ${val}`}
                      >
                        {val}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-[var(--text-muted)]">
              Confusion matrix data unavailable.
            </p>
          )}
        </div>

        {/* Classification Report */}
        <div className="glass-card p-6">
          <h3 className="text-base font-semibold mb-4">Classification Report</h3>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Class</th>
                  <th>Precision</th>
                  <th>Recall</th>
                  <th>F1-Score</th>
                  <th>Support</th>
                </tr>
              </thead>
              <tbody>
                {speciesKeys.map((key) => {
                  const entry = report[key] as ClassificationReportEntry;
                  return (
                    <tr key={key}>
                      <td className="font-semibold capitalize">{key}</td>
                      <td>{formatScore(entry.precision)}</td>
                      <td>{formatScore(entry.recall)}</td>
                      <td>{formatScore(entry["f1-score"])}</td>
                      <td>{entry.support}</td>
                    </tr>
                  );
                })}
                {summaryKeys.map((key) => {
                  const entry = report[key];
                  if (typeof entry === "number") {
                    return (
                      <tr
                        key={key}
                        className="border-t-2 border-[var(--border-color)] font-semibold"
                      >
                        <td className="capitalize">{key}</td>
                        <td className="text-[var(--text-muted)]">—</td>
                        <td className="text-[var(--text-muted)]">—</td>
                        <td>{formatScore(entry)}</td>
                        <td>{totalSupport || "—"}</td>
                      </tr>
                    );
                  }
                  const obj = entry as ClassificationReportEntry;
                  return (
                    <tr key={key} className="font-medium">
                      <td className="capitalize text-[var(--text-secondary)]">
                        {key}
                      </td>
                      <td>{formatScore(obj.precision)}</td>
                      <td>{formatScore(obj.recall)}</td>
                      <td>{formatScore(obj["f1-score"])}</td>
                      <td>{obj.support}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 4. Cross-Validation */}
      <div className="glass-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <h3 className="text-base font-semibold flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[var(--accent-emerald)]" />
            Cross-Validation Results
          </h3>
          <div className="flex items-center gap-6">
            <div>
              <span className="text-xs uppercase tracking-wider text-[var(--text-muted)] block">
                Mean Accuracy
              </span>
              <span className="text-2xl font-bold text-[var(--accent-emerald)]">
                {formatPercent(selectedModel.cross_val_mean)}
              </span>
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-[var(--text-muted)] block">
                Std Deviation
              </span>
              <span className="text-2xl font-bold text-[var(--text-primary)]">
                ±{formatPercent(selectedModel.cross_val_std)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {(selectedModel.cross_val_scores ?? []).map((score, idx) => (
            <span key={`fold-${idx}`} className="badge badge-blue">
              Fold {idx + 1}: {formatPercent(score)}
            </span>
          ))}
        </div>
      </div>

      {/* 5. Feature Importance (only if exists) */}
      {selectedModel.feature_importance &&
        selectedModel.feature_importance.length > 0 && (
          <div className="glass-card p-6">
            <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[var(--accent-violet)]" />
              Feature Importance
            </h3>
            <div className="w-full h-[260px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={selectedModel.feature_importance}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(148, 163, 184, 0.12)"
                  />
                  <XAxis
                    type="number"
                    stroke="#94a3b8"
                    tick={{ fill: "#94a3b8", fontSize: 12 }}
                  />
                  <YAxis
                    type="category"
                    dataKey="feature"
                    width={150}
                    stroke="#94a3b8"
                    tick={{ fill: "#f1f5f9", fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={DARK_TOOLTIP_STYLE}
                    formatter={(val: any) => [
                      typeof val === "number" ? val.toFixed(4) : String(val ?? ""),
                      "Importance",
                    ]}
                  />
                  <Bar
                    dataKey="importance"
                    fill="#8b5cf6"
                    radius={[0, 6, 6, 0]}
                    barSize={24}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

      {/* 6. Model Comparison (only if 2+ trained models) */}
      {trainedModels.length >= 2 && comparisonModels.length >= 2 && (
        <div className="glass-card p-6 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold flex items-center gap-2">
              <Award className="w-5 h-5 text-[var(--accent-amber)]" />
              Model Comparison
            </h3>
            {comparison?.best_model_label && (
              <span className="badge badge-green">
                Best: {comparison.best_model_label} (
                {formatPercent(comparison.best_accuracy)})
              </span>
            )}
          </div>

          {/* Accuracy BarChart */}
          <div className="w-full h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={comparisonModels.map((m) => ({
                  ...m,
                  accuracyPct: Number((m.accuracy * 100).toFixed(2)),
                }))}
                margin={{ top: 10, right: 20, left: 0, bottom: 10 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(148, 163, 184, 0.12)"
                />
                <XAxis
                  dataKey="label"
                  stroke="#94a3b8"
                  tick={{ fill: "#f1f5f9", fontSize: 12 }}
                />
                <YAxis
                  domain={[0, 100]}
                  stroke="#94a3b8"
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  unit="%"
                />
                <Tooltip
                  contentStyle={DARK_TOOLTIP_STYLE}
                  formatter={(val: any) => [
                    typeof val === "number"
                      ? `${val.toFixed(2)}%`
                      : String(val ?? ""),
                    "Accuracy",
                  ]}
                />
                <Bar dataKey="accuracyPct" radius={[6, 6, 0, 0]} barSize={44}>
                  {comparisonModels.map((entry, idx) => (
                    <Cell
                      key={entry.algorithm}
                      fill={COMPARISON_COLORS[idx % COMPARISON_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Side-by-Side Metrics Table */}
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Model</th>
                  <th>Accuracy</th>
                  <th>Precision</th>
                  <th>Recall</th>
                  <th>F1-Score</th>
                  <th>CV Mean (±Std)</th>
                  <th>Train Time</th>
                </tr>
              </thead>
              <tbody>
                {comparisonModels.map((m, idx) => {
                  const isBest = m.algorithm === bestAlgorithm;
                  return (
                    <tr
                      key={m.algorithm}
                      style={
                        isBest
                          ? { backgroundColor: "rgba(16, 185, 129, 0.12)" }
                          : undefined
                      }
                    >
                      <td className="font-semibold">
                        <div className="flex items-center gap-2">
                          <span
                            className="inline-block w-2.5 h-2.5 rounded-full"
                            style={{
                              backgroundColor:
                                COMPARISON_COLORS[
                                  idx % COMPARISON_COLORS.length
                                ],
                            }}
                          />
                          <span>{m.label}</span>
                          {isBest && (
                            <span className="badge badge-green">Best</span>
                          )}
                        </div>
                      </td>
                      <td className="font-semibold">
                        {formatPercent(m.accuracy)}
                      </td>
                      <td>{formatPercent(m.precision)}</td>
                      <td>{formatPercent(m.recall)}</td>
                      <td>{formatPercent(m.f1)}</td>
                      <td>
                        {formatPercent(m.cross_val_mean)} (±
                        {formatPercent(m.cross_val_std)})
                      </td>
                      <td>{m.training_time.toFixed(4)}s</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default ModelEvaluation;
