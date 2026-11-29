import { useEffect, useState } from "react";
import {
  Cpu,
  Play,
  Zap,
  Settings,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react";
import { api } from "../services/api";
import type { AlgorithmInfo, ModelStatus } from "../types";

function formatPercent(value?: number): string {
  if (value === undefined || value === null) return "—";
  return `${(value * 100).toFixed(2)}%`;
}

export default function ModelTraining() {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<string>("knn");
  const [algorithms, setAlgorithms] = useState<AlgorithmInfo[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [params, setParams] = useState<Record<string, any>>({});
  const [testSize, setTestSize] = useState<number>(0.2);
  const [randomState, setRandomState] = useState<number>(42);
  const [cvFolds, setCvFolds] = useState<number>(5);
  const [training, setTraining] = useState<boolean>(false);
  const [trainingResult, setTrainingResult] = useState<ModelStatus | null>(null);
  const [allResults, setAllResults] = useState<Record<string, ModelStatus> | null>(null);
  const [modelStatuses, setModelStatuses] = useState<ModelStatus[]>([]);
  const [error, setError] = useState<string>("");

  const refreshStatuses = async () => {
    const statuses = await api.getModelStatuses();
    setModelStatuses(statuses);
    return statuses;
  };

  useEffect(() => {
    let mounted = true;
    const loadInitialData = async () => {
      try {
        const [algos, statuses] = await Promise.all([
          api.getAlgorithms(),
          api.getModelStatuses(),
        ]);
        if (!mounted) return;
        setAlgorithms(algos);
        setModelStatuses(statuses);
        const initialAlgo = algos.find((a) => a.algorithm === "knn");
        if (initialAlgo) {
          setParams({ ...initialAlgo.default_params });
        }
        const initialStatus = statuses.find(
          (s) => s.algorithm === "knn" && s.status === "trained"
        );
        if (initialStatus) {
          setTrainingResult(initialStatus);
        }
      } catch (err) {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : "Failed to load algorithms.");
      }
    };
    loadInitialData();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSelectAlgorithm = (algo: AlgorithmInfo) => {
    setSelectedAlgorithm(algo.algorithm);
    setParams({ ...algo.default_params });
    const existingStatus = modelStatuses.find(
      (s) => s.algorithm === algo.algorithm && s.status === "trained"
    );
    setTrainingResult(existingStatus ?? null);
  };

  const updateParam = (key: string, value: unknown) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  const handleTrain = async () => {
    setTraining(true);
    setError("");
    try {
      const result = await api.trainModel({
        algorithm: selectedAlgorithm,
        params,
        test_size: testSize,
        random_state: randomState,
        cv_folds: cvFolds,
      });
      setTrainingResult(result);
      await refreshStatuses();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Model training failed.");
    } finally {
      setTraining(false);
    }
  };

  const handleTrainAll = async () => {
    setTraining(true);
    setError("");
    try {
      const results = await api.trainAll(testSize, randomState, cvFolds);
      setAllResults(results);
      if (results[selectedAlgorithm]?.status === "trained") {
        setTrainingResult(results[selectedAlgorithm]);
      }
      await refreshStatuses();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to train all models.");
    } finally {
      setTraining(false);
    }
  };

  const selectedAlgoInfo = algorithms.find((a) => a.algorithm === selectedAlgorithm);
  const currentStatusObj = modelStatuses.find((s) => s.algorithm === selectedAlgorithm);
  const currentStatus: "training" | "trained" | "not_trained" = training
    ? "training"
    : currentStatusObj?.status === "trained" ||
        (trainingResult?.algorithm === selectedAlgorithm &&
          trainingResult?.status === "trained")
      ? "trained"
      : "not_trained";

  const renderHyperparameters = () => {
    switch (selectedAlgorithm) {
      case "knn":
        return (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label className="text-slate-300 font-medium">n_neighbors</label>
                <span className="text-blue-400 font-semibold">
                  {Number(params.n_neighbors ?? 5)}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={20}
                step={1}
                value={Number(params.n_neighbors ?? 5)}
                onChange={(e) => updateParam("n_neighbors", Number(e.target.value))}
              />
            </div>

            <div>
              <label className="block text-sm text-slate-300 font-medium mb-1.5">
                weights
              </label>
              <select
                className="input-field"
                value={String(params.weights ?? "uniform")}
                onChange={(e) => updateParam("weights", e.target.value)}
              >
                <option value="uniform">uniform</option>
                <option value="distance">distance</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-slate-300 font-medium mb-1.5">
                metric
              </label>
              <select
                className="input-field"
                value={String(params.metric ?? "minkowski")}
                onChange={(e) => updateParam("metric", e.target.value)}
              >
                <option value="minkowski">minkowski</option>
                <option value="euclidean">euclidean</option>
                <option value="manhattan">manhattan</option>
              </select>
            </div>
          </div>
        );

      case "decision_tree":
        return (
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <label className="text-slate-300 font-medium">max_depth</label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={params.max_depth === null || params.max_depth === undefined}
                      onChange={(e) =>
                        updateParam("max_depth", e.target.checked ? null : 5)
                      }
                      className="accent-blue-500"
                    />
                    Unlimited (null)
                  </label>
                  <span className="text-blue-400 font-semibold">
                    {params.max_depth === null || params.max_depth === undefined
                      ? "None"
                      : Number(params.max_depth)}
                  </span>
                </div>
              </div>
              <input
                type="range"
                min={1}
                max={20}
                step={1}
                disabled={params.max_depth === null || params.max_depth === undefined}
                value={Number(params.max_depth ?? 5)}
                onChange={(e) => updateParam("max_depth", Number(e.target.value))}
                className="disabled:opacity-40"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label className="text-slate-300 font-medium">min_samples_split</label>
                <span className="text-blue-400 font-semibold">
                  {Number(params.min_samples_split ?? 2)}
                </span>
              </div>
              <input
                type="range"
                min={2}
                max={10}
                step={1}
                value={Number(params.min_samples_split ?? 2)}
                onChange={(e) => updateParam("min_samples_split", Number(e.target.value))}
              />
            </div>

            <div>
              <label className="block text-sm text-slate-300 font-medium mb-1.5">
                criterion
              </label>
              <select
                className="input-field"
                value={String(params.criterion ?? "gini")}
                onChange={(e) => updateParam("criterion", e.target.value)}
              >
                <option value="gini">gini</option>
                <option value="entropy">entropy</option>
              </select>
            </div>
          </div>
        );

      case "random_forest":
        return (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label className="text-slate-300 font-medium">n_estimators</label>
                <span className="text-blue-400 font-semibold">
                  {Number(params.n_estimators ?? 100)}
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={500}
                step={10}
                value={Number(params.n_estimators ?? 100)}
                onChange={(e) => updateParam("n_estimators", Number(e.target.value))}
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-sm mb-1.5">
                <label className="text-slate-300 font-medium">max_depth</label>
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={params.max_depth === null || params.max_depth === undefined}
                      onChange={(e) =>
                        updateParam("max_depth", e.target.checked ? null : 5)
                      }
                      className="accent-blue-500"
                    />
                    Unlimited (null)
                  </label>
                  <span className="text-blue-400 font-semibold">
                    {params.max_depth === null || params.max_depth === undefined
                      ? "None"
                      : Number(params.max_depth)}
                  </span>
                </div>
              </div>
              <input
                type="range"
                min={1}
                max={20}
                step={1}
                disabled={params.max_depth === null || params.max_depth === undefined}
                value={Number(params.max_depth ?? 5)}
                onChange={(e) => updateParam("max_depth", Number(e.target.value))}
                className="disabled:opacity-40"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-300 font-medium mb-1.5">
                criterion
              </label>
              <select
                className="input-field"
                value={String(params.criterion ?? "gini")}
                onChange={(e) => updateParam("criterion", e.target.value)}
              >
                <option value="gini">gini</option>
                <option value="entropy">entropy</option>
              </select>
            </div>
          </div>
        );

      case "svm":
        return (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label className="text-slate-300 font-medium">C</label>
                <span className="text-blue-400 font-semibold">
                  {Number(params.C ?? 1.0).toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.01}
                max={10}
                step={0.01}
                value={Number(params.C ?? 1.0)}
                onChange={(e) => updateParam("C", Number(e.target.value))}
              />
            </div>

            <div>
              <label className="block text-sm text-slate-300 font-medium mb-1.5">
                kernel
              </label>
              <select
                className="input-field"
                value={String(params.kernel ?? "rbf")}
                onChange={(e) => updateParam("kernel", e.target.value)}
              >
                <option value="rbf">rbf</option>
                <option value="linear">linear</option>
                <option value="poly">poly</option>
                <option value="sigmoid">sigmoid</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-slate-300 font-medium mb-1.5">
                gamma
              </label>
              <select
                className="input-field"
                value={String(params.gamma ?? "scale")}
                onChange={(e) => updateParam("gamma", e.target.value)}
              >
                <option value="scale">scale</option>
                <option value="auto">auto</option>
              </select>
            </div>
          </div>
        );

      case "logistic_regression":
        return (
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label className="text-slate-300 font-medium">C</label>
                <span className="text-blue-400 font-semibold">
                  {Number(params.C ?? 1.0).toFixed(2)}
                </span>
              </div>
              <input
                type="range"
                min={0.01}
                max={10}
                step={0.01}
                value={Number(params.C ?? 1.0)}
                onChange={(e) => updateParam("C", Number(e.target.value))}
              />
            </div>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label className="text-slate-300 font-medium">max_iter</label>
                <span className="text-blue-400 font-semibold">
                  {Number(params.max_iter ?? 200)}
                </span>
              </div>
              <input
                type="range"
                min={100}
                max={1000}
                step={50}
                value={Number(params.max_iter ?? 200)}
                onChange={(e) => updateParam("max_iter", Number(e.target.value))}
              />
            </div>

            <div>
              <label className="block text-sm text-slate-300 font-medium mb-1.5">
                solver
              </label>
              <select
                className="input-field"
                value={String(params.solver ?? "lbfgs")}
                onChange={(e) => updateParam("solver", e.target.value)}
              >
                <option value="lbfgs">lbfgs</option>
                <option value="liblinear">liblinear</option>
                <option value="newton-cg">newton-cg</option>
              </select>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fade-in space-y-6">
      <div className="page-header">
        <div className="flex items-center gap-3">
          <Cpu className="w-7 h-7 text-blue-400" />
          <h2 className="!mb-0">Model Training</h2>
        </div>
        <p>
          Configure algorithm hyperparameters, train-test split, and cross-validation to
          train models on the Iris dataset.
        </p>
      </div>

      {error && (
        <div className="glass-card p-4 border-rose-500/40 bg-rose-500/10 flex items-center gap-3 text-rose-300 text-sm">
          <XCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid-2 items-start">
        {/* LEFT PANEL */}
        <div className="glass-card p-6 space-y-6">
          {/* Select Algorithm */}
          <div>
            <h3 className="text-base font-semibold text-slate-100 mb-3 flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-400" />
              Select Algorithm
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {algorithms.map((algo) => {
                const isSelected = algo.algorithm === selectedAlgorithm;
                const statusEntry = modelStatuses.find(
                  (s) => s.algorithm === algo.algorithm
                );
                const isTrained =
                  statusEntry?.status === "trained" || algo.is_trained;
                return (
                  <button
                    key={algo.algorithm}
                    type="button"
                    onClick={() => handleSelectAlgorithm(algo)}
                    className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? "border-blue-500 bg-blue-500/15 shadow-lg shadow-blue-500/10"
                        : "border-slate-700/70 bg-slate-900/50 hover:border-slate-600"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-slate-100">
                        {algo.label}
                      </span>
                      {isTrained && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 text-xs text-slate-400">
                      <span className="uppercase tracking-wider">
                        {algo.algorithm.replace("_", " ")}
                      </span>
                      {algo.needs_scaling && (
                        <span className="badge badge-blue !py-0 !px-2 !text-[10px]">
                          Scaled
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hyperparameters */}
          <div className="border-t border-slate-800 pt-5">
            <h3 className="text-base font-semibold text-slate-100 mb-3 flex items-center gap-2">
              <Settings className="w-4 h-4 text-violet-400" />
              Hyperparameters
              {selectedAlgoInfo && (
                <span className="text-xs font-normal text-slate-400 ml-auto">
                  {selectedAlgoInfo.label}
                </span>
              )}
            </h3>
            {renderHyperparameters()}
          </div>

          {/* Training Configuration */}
          <div className="border-t border-slate-800 pt-5 space-y-4">
            <h3 className="text-base font-semibold text-slate-100">
              Training Configuration
            </h3>

            <div>
              <div className="flex justify-between text-sm mb-1.5">
                <label className="text-slate-300 font-medium">test_size</label>
                <span className="text-blue-400 font-semibold">
                  {testSize.toFixed(2)} ({Math.round(testSize * 100)}% test)
                </span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.5}
                step={0.05}
                value={testSize}
                onChange={(e) => setTestSize(Number(e.target.value))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-slate-300 font-medium mb-1.5">
                  random_state
                </label>
                <input
                  type="number"
                  min={0}
                  className="input-field"
                  value={randomState}
                  onChange={(e) => setRandomState(Number(e.target.value))}
                />
              </div>

              <div>
                <label className="block text-sm text-slate-300 font-medium mb-1.5">
                  cv_folds
                </label>
                <input
                  type="number"
                  min={2}
                  max={20}
                  className="input-field"
                  value={cvFolds}
                  onChange={(e) => setCvFolds(Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="border-t border-slate-800 pt-5 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn-primary flex-1 justify-center"
              disabled={training}
              onClick={handleTrain}
            >
              {training ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              {training ? "Training..." : "Train Model"}
            </button>

            <button
              type="button"
              className="btn-secondary flex-1 justify-center"
              disabled={training}
              onClick={handleTrainAll}
            >
              {training ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Zap className="w-4 h-4" />
              )}
              Train All Models
            </button>
          </div>
        </div>

        {/* RIGHT PANEL */}
        <div className="glass-card p-6 space-y-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-100">
                Training Results
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {selectedAlgoInfo?.label ?? selectedAlgorithm}
              </p>
            </div>

            {currentStatus === "training" && (
              <span className="badge badge-amber pulse-glow gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                training
              </span>
            )}
            {currentStatus === "trained" && (
              <span className="badge badge-green gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                trained
              </span>
            )}
            {currentStatus === "not_trained" && (
              <span className="badge badge-amber">not_trained</span>
            )}
          </div>

          {trainingResult ? (
            <div className="space-y-5">
              {/* 4 Stat Cards */}
              <div className="grid grid-cols-2 gap-3">
                <div className="stat-card">
                  <div className="text-xs text-slate-400 uppercase tracking-wider">
                    Accuracy
                  </div>
                  <div className="text-2xl font-bold text-blue-400 mt-1">
                    {formatPercent(trainingResult.accuracy)}
                  </div>
                </div>

                <div className="stat-card">
                  <div className="text-xs text-slate-400 uppercase tracking-wider">
                    Precision
                  </div>
                  <div className="text-2xl font-bold text-violet-400 mt-1">
                    {formatPercent(trainingResult.precision)}
                  </div>
                </div>

                <div className="stat-card">
                  <div className="text-xs text-slate-400 uppercase tracking-wider">
                    Recall
                  </div>
                  <div className="text-2xl font-bold text-cyan-400 mt-1">
                    {formatPercent(trainingResult.recall)}
                  </div>
                </div>

                <div className="stat-card">
                  <div className="text-xs text-slate-400 uppercase tracking-wider">
                    F1 Score
                  </div>
                  <div className="text-2xl font-bold text-emerald-400 mt-1">
                    {formatPercent(trainingResult.f1)}
                  </div>
                </div>
              </div>

              {/* Cross-validation & Training Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">
                    Cross-Validation
                  </div>
                  <div className="text-lg font-semibold text-slate-100">
                    {formatPercent(trainingResult.cross_val_mean)} ±{" "}
                    {formatPercent(trainingResult.cross_val_std)}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">
                    Training Time
                  </div>
                  <div className="text-lg font-semibold text-slate-100">
                    {trainingResult.training_time !== undefined
                      ? `${trainingResult.training_time.toFixed(4)} s`
                      : "—"}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 rounded-xl border border-dashed border-slate-700 text-center text-slate-400 text-sm">
              No training results yet for{" "}
              <span className="text-slate-200 font-medium">
                {selectedAlgoInfo?.label ?? selectedAlgorithm}
              </span>
              . Configure hyperparameters and click{" "}
              <span className="text-blue-400 font-medium">Train Model</span> to begin.
            </div>
          )}

          {/* All Models Summary */}
          {allResults && (
            <div className="border-t border-slate-800 pt-5 space-y-3">
              <h4 className="text-sm font-semibold text-slate-200">
                All Models Summary
              </h4>
              <div className="space-y-2">
                {Object.entries(allResults).map(([algoKey, res]) => {
                  const isSuccess = res.status === "trained";
                  return (
                    <div
                      key={algoKey}
                      className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {isSuccess ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                        )}
                        <div className="truncate">
                          <div className="text-sm font-medium text-slate-100 truncate">
                            {res.label || algoKey}
                          </div>
                          {isSuccess && (
                            <div className="text-xs text-slate-400">
                              CV: {formatPercent(res.cross_val_mean)} ±{" "}
                              {formatPercent(res.cross_val_std)} •{" "}
                              {res.training_time !== undefined
                                ? `${res.training_time.toFixed(4)}s`
                                : "—"}
                            </div>
                          )}
                        </div>
                      </div>

                      {isSuccess ? (
                        <div className="text-right shrink-0">
                          <div className="text-sm font-bold text-blue-400">
                            {formatPercent(res.accuracy)}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            F1: {formatPercent(res.f1)}
                          </div>
                        </div>
                      ) : (
                        <span className="badge badge-rose">failed</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
