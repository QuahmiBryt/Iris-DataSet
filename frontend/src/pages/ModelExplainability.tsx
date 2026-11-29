import { useEffect, useState } from "react";
import {
  Brain,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Info,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { api } from "../services/api";
import type { AlgorithmInfo, ModelStatus } from "../types";

interface MLConcept {
  key: string;
  title: string;
  description: string;
}

const ML_CONCEPTS: MLConcept[] = [
  {
    key: "overfitting",
    title: "Overfitting",
    description:
      "Overfitting happens when a model learns the training data too closely, capturing random noise and quirks instead of the underlying pattern. While an overfit model achieves very high accuracy on the training set, it struggles to generalize and performs poorly on unseen test data. Techniques such as limiting tree depth, adding regularization, and using cross-validation help prevent overfitting.",
  },
  {
    key: "underfitting",
    title: "Underfitting",
    description:
      "Underfitting occurs when a model is too simple to capture the true structure of the data, resulting in poor performance on both the training set and new, unseen data. For example, trying to separate complex nonlinear classes with an overly rigid linear boundary can lead to underfitting. Choosing a more expressive algorithm or tuning hyperparameters can resolve underfitting.",
  },
  {
    key: "cross_validation",
    title: "Cross-Validation",
    description:
      "Cross-validation is a resampling technique used to evaluate how reliably a model generalizes to independent data. In k-fold cross-validation, the dataset is split into k equal parts; the model is trained on k - 1 folds and tested on the remaining fold, repeating this k times so every sample is tested once. Averaging the scores gives a more trustworthy estimate of performance than a single train-test split.",
  },
  {
    key: "feature_scaling",
    title: "Feature Scaling",
    description:
      "Feature scaling standardizes or normalizes numerical input features so they share a comparable range, such as a mean of zero and unit variance. Distance- and gradient-based algorithms like K-Nearest Neighbors, Support Vector Machines, and Logistic Regression rely heavily on feature scaling because features with larger numeric ranges would otherwise dominate calculations. Tree-based models like Decision Trees and Random Forests are invariant to feature scaling.",
  },
];

const CONFIDENCE_POINTS = [
  "Model confidence = probability assigned to prediction",
  "High confidence ≠ guaranteed correctness",
  "Always validate with domain expertise",
  "Confidence depends on similarity to training data",
];

function ModelExplainability() {
  const [algorithms, setAlgorithms] = useState<AlgorithmInfo[]>([]);
  const [selectedAlgo, setSelectedAlgo] = useState<string>("knn");
  const [modelStatuses, setModelStatuses] = useState<ModelStatus[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        setLoading(true);
        const [algosData, statusesData] = await Promise.all([
          api.getAlgorithms(),
          api.getModelStatuses(),
        ]);
        if (!active) return;
        setAlgorithms(algosData);
        setModelStatuses(statusesData);
        if (algosData.length > 0 && !algosData.some((a) => a.algorithm === "knn")) {
          setSelectedAlgo(algosData[0].algorithm);
        }
        setError(null);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load model information.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, []);

  const toggleConcept = (key: string) => {
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const selectedAlgorithm = algorithms.find((a) => a.algorithm === selectedAlgo);
  const selectedStatus = modelStatuses.find((s) => s.algorithm === selectedAlgo);
  const isTrained =
    selectedStatus?.status === "trained" || Boolean(selectedAlgorithm?.is_trained);
  const featureImportance =
    isTrained && selectedStatus?.feature_importance && selectedStatus.feature_importance.length > 0
      ? [...selectedStatus.feature_importance].sort((a, b) => b.importance - a.importance)
      : null;

  return (
    <div className="fade-in space-y-6">
      <div className="page-header">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-blue-500/15 text-blue-400">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h2>Understand Your Model</h2>
            <p>
              Explore how each machine learning algorithm makes decisions, its trade-offs, and key
              concepts behind model predictions.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div className="glass-card p-4 border-rose-500/40 text-rose-300 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
          <span className="text-sm">{error}</span>
        </div>
      )}

      {/* 1. Algorithm Selector Cards */}
      <section className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          Select an Algorithm
        </h3>
        {loading ? (
          <div className="glass-card p-8 flex items-center justify-center gap-3 text-slate-400">
            <div className="spinner" />
            <span>Loading algorithms...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {algorithms.map((algo) => {
              const status = modelStatuses.find((s) => s.algorithm === algo.algorithm);
              const trained = status?.status === "trained" || algo.is_trained;
              const isSelected = selectedAlgo === algo.algorithm;

              return (
                <button
                  key={algo.algorithm}
                  type="button"
                  onClick={() => setSelectedAlgo(algo.algorithm)}
                  className={`glass-card p-4 text-left cursor-pointer transition-all ${
                    isSelected
                      ? "ring-2 ring-blue-500 border-blue-500/60 bg-blue-500/10"
                      : "hover:border-blue-500/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="font-semibold text-sm text-slate-100 leading-snug">
                      {algo.label}
                    </span>
                    <span className={`badge ${trained ? "badge-green" : "badge-amber"}`}>
                      {trained ? "Trained" : "Untrained"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mt-3">
                    <span>{algo.needs_scaling ? "Needs scaling" : "Scale invariant"}</span>
                    {trained && status?.accuracy !== undefined && (
                      <span className="text-emerald-400 font-semibold">
                        {(status.accuracy * 100).toFixed(1)}% acc
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. How It Works */}
      <section className="glass-card p-6 space-y-3">
        <div className="flex items-center gap-2.5">
          <Lightbulb className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-bold text-slate-100">
            How It Works{selectedAlgorithm ? ` — ${selectedAlgorithm.label}` : ""}
          </h3>
        </div>
        <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
          {selectedAlgorithm?.how_it_works ||
            "Select an algorithm above to inspect how it processes input features and produces classifications."}
        </p>
      </section>

      {/* 3. Strengths & Limitations */}
      <section className="grid-2">
        <div className="glass-card p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <h3 className="text-lg font-bold text-slate-100">Strengths</h3>
          </div>
          <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
            {selectedAlgorithm?.strengths || "No strength details available for this algorithm."}
          </p>
        </div>

        <div className="glass-card p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-bold text-slate-100">Limitations</h3>
          </div>
          <p className="text-slate-300 leading-relaxed text-sm sm:text-base">
            {selectedAlgorithm?.limitations || "No limitation details available for this algorithm."}
          </p>
        </div>
      </section>

      {/* 4. Feature Importance */}
      <section className="glass-card p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5">
            <Brain className="w-5 h-5 text-violet-400" />
            <h3 className="text-lg font-bold text-slate-100">Feature Importance</h3>
          </div>
          {featureImportance && (
            <span className="badge badge-violet">
              {selectedAlgorithm?.label || selectedAlgo}
            </span>
          )}
        </div>

        {featureImportance ? (
          <div className="w-full h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={featureImportance}
                layout="vertical"
                margin={{ top: 8, right: 24, left: 24, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  type="number"
                  stroke="#94a3b8"
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                />
                <YAxis
                  type="category"
                  dataKey="feature"
                  width={135}
                  stroke="#94a3b8"
                  tick={{ fill: "#e2e8f0", fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#111827",
                    border: "1px solid #334155",
                    borderRadius: "8px",
                    color: "#f1f5f9",
                  }}
                  formatter={(value: unknown) => [
                    typeof value === "number" ? value.toFixed(4) : String(value),
                    "Importance",
                  ]}
                />
                <Bar
                  dataKey="importance"
                  fill="#3b82f6"
                  radius={[0, 6, 6, 0]}
                  barSize={24}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-slate-700 bg-slate-900/40 p-8 text-center text-slate-400 text-sm">
            Train this model to see feature importance.
          </div>
        )}
      </section>

      {/* 5. Understanding Confidence */}
      <section className="glass-card p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <Info className="w-5 h-5 text-cyan-400" />
          <h3 className="text-lg font-bold text-slate-100">Understanding Confidence</h3>
        </div>
        <ul className="space-y-2.5">
          {CONFIDENCE_POINTS.map((point) => (
            <li key={point} className="flex items-start gap-2.5 text-slate-300 text-sm sm:text-base">
              <Info className="w-4 h-4 text-blue-400 mt-1 shrink-0" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 6. Key ML Concepts */}
      <section className="space-y-4">
        <div className="flex items-center gap-2.5">
          <BookOpen className="w-5 h-5 text-blue-400" />
          <h3 className="text-lg font-bold text-slate-100">Key ML Concepts</h3>
        </div>

        <div className="space-y-3">
          {ML_CONCEPTS.map((concept) => {
            const isOpen = Boolean(expanded[concept.key]);
            return (
              <div key={concept.key} className="glass-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggleConcept(concept.key)}
                  className="w-full p-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:bg-blue-500/5 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-4 h-4 text-violet-400 shrink-0" />
                    <span className="font-semibold text-slate-100">{concept.title}</span>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-slate-300 text-sm sm:text-base leading-relaxed border-t border-slate-800/70">
                    {concept.description}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default ModelExplainability;
