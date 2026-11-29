import { useEffect, useState } from "react";
import {
  ArrowRight,
  Bot,
  Columns3,
  Database,
  Layers,
  Target,
  Trophy,
} from "lucide-react";
import { api } from "../services/api";
import type {
  DatasetInfo,
  ModelComparison,
  ModelStatus,
  Page,
} from "../types";

interface OverviewProps {
  onNavigate: (page: Page) => void;
}

const SPECIES_META = [
  {
    key: "setosa",
    label: "Iris setosa",
    textClass: "species-setosa",
    barColor: "var(--accent-blue)",
  },
  {
    key: "versicolor",
    label: "Iris versicolor",
    textClass: "species-versicolor",
    barColor: "var(--accent-violet)",
  },
  {
    key: "virginica",
    label: "Iris virginica",
    textClass: "species-virginica",
    barColor: "var(--accent-emerald)",
  },
] as const;

export function Overview({ onNavigate }: OverviewProps) {
  const [datasetInfo, setDatasetInfo] = useState<DatasetInfo | null>(null);
  const [modelStatuses, setModelStatuses] = useState<ModelStatus[]>([]);
  const [comparison, setComparison] = useState<ModelComparison | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError(null);

      try {
        const [info, statuses, comp] = await Promise.all([
          api.getDatasetInfo(),
          api.getModelStatuses(),
          api.compareModels().catch(() => null),
        ]);

        if (!active) return;
        setDatasetInfo(info);
        setModelStatuses(statuses);
        setComparison(comp);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load dashboard overview data."
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="spinner" aria-label="Loading dashboard overview" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="fade-in">
        <div className="page-header">
          <h2>Dashboard Overview</h2>
          <p>
            Explore the Iris dataset, train classification models, and inspect
            live predictions.
          </p>
        </div>
        <div
          className="glass-card p-6"
          style={{ borderColor: "rgba(244, 63, 94, 0.4)" }}
        >
          <p className="font-semibold" style={{ color: "var(--accent-rose)" }}>
            Unable to load overview data
          </p>
          <p className="mt-1 text-sm" style={{ color: "var(--text-secondary)" }}>
            {error}
          </p>
        </div>
      </div>
    );
  }

  const totalRecords = datasetInfo?.n_rows ?? 150;
  const speciesCount = datasetInfo?.target_names?.length ?? 3;
  const featureCount = datasetInfo?.n_features ?? 4;
  const algorithmCount = modelStatuses.length > 0 ? modelStatuses.length : 5;
  const trainedCount = modelStatuses.filter(
    (m) => m.status === "trained"
  ).length;
  const bestModel =
    comparison?.best_model_label || comparison?.best_model || "None";
  const bestAccuracy =
    typeof comparison?.best_accuracy === "number"
      ? `${(comparison.best_accuracy * 100).toFixed(1)}%`
      : "N/A";

  const statCards = [
    {
      label: "Total Records",
      value: String(totalRecords),
      icon: Database,
      color: "var(--accent-blue)",
    },
    {
      label: "Species",
      value: String(speciesCount),
      icon: Layers,
      color: "var(--accent-violet)",
    },
    {
      label: "Features",
      value: String(featureCount),
      icon: Columns3,
      color: "var(--accent-cyan)",
    },
    {
      label: "Algorithms",
      value: String(algorithmCount),
      icon: Bot,
      color: "var(--accent-emerald)",
    },
    {
      label: "Best Model",
      value: bestModel,
      icon: Trophy,
      color: "var(--accent-amber)",
    },
    {
      label: "Best Accuracy",
      value: bestAccuracy,
      icon: Target,
      color: "var(--accent-rose)",
    },
  ];

  const speciesCounts = datasetInfo?.species_counts ?? {
    setosa: 50,
    versicolor: 50,
    virginica: 50,
  };

  return (
    <div className="fade-in space-y-6">
      <div className="page-header">
        <h2>Dashboard Overview</h2>
        <p>
          Iris Intelligence Lab summary — dataset metrics, model readiness (
          {trainedCount}/{algorithmCount} trained), and quick navigation.
        </p>
      </div>

      <div className="grid-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="stat-card">
              <div className="flex items-center justify-between gap-3">
                <span
                  className="text-xs font-medium uppercase tracking-wider"
                  style={{ color: "var(--text-muted)" }}
                >
                  {card.label}
                </span>
                <Icon size={18} style={{ color: card.color }} />
              </div>
              <div
                className="mt-3 text-2xl font-bold tracking-tight"
                style={{ color: "var(--text-primary)" }}
              >
                {card.value}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid-2">
        <section className="glass-card p-6">
          <h3
            className="text-lg font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            Quick Actions
          </h3>
          <p
            className="mt-1 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Jump directly into model training, real-time inference, or dataset
            exploration.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn-primary"
              onClick={() => onNavigate("training")}
            >
              Train Models
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigate("prediction")}
            >
              Run Prediction
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigate("dataset")}
            >
              Explore Dataset
              <ArrowRight size={16} />
            </button>
          </div>
        </section>

        <section className="glass-card p-6">
          <div className="flex items-center justify-between">
            <h3
              className="text-lg font-semibold"
              style={{ color: "var(--text-primary)" }}
            >
              Species Distribution
            </h3>
            <span className="badge badge-blue">{totalRecords} Samples</span>
          </div>
          <p
            className="mt-1 text-sm"
            style={{ color: "var(--text-secondary)" }}
          >
            Balanced multi-class distribution across all three Iris species.
          </p>

          <div className="mt-4 space-y-3">
            {SPECIES_META.map((sp) => {
              const count = speciesCounts[sp.key] ?? 50;
              const pct =
                totalRecords > 0 ? Math.round((count / totalRecords) * 100) : 0;

              return (
                <div key={sp.key} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className={`font-semibold ${sp.textClass}`}>
                      {sp.label}
                    </span>
                    <span style={{ color: "var(--text-secondary)" }}>
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div
                    className="h-2 w-full overflow-hidden rounded-full"
                    style={{ background: "var(--border-color)" }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${pct}%`,
                        background: sp.barColor,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Overview;
