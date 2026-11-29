import { Fragment, useEffect, useState } from "react";
import {
  ScatterChart,
  Scatter,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { BarChart3 } from "lucide-react";
import { api } from "../services/api";
import type {
  ScatterPoint,
  CorrelationMatrix,
  DistributionPoint,
} from "../types";

const SPECIES_COLORS: Record<string, string> = {
  setosa: "#3b82f6",
  versicolor: "#8b5cf6",
  virginica: "#10b981",
};

const SPECIES_LIST = ["setosa", "versicolor", "virginica"] as const;

const SPECIES_COUNTS = [
  { name: "setosa", count: 50 },
  { name: "versicolor", count: 50 },
  { name: "virginica", count: 50 },
];

const TOOLTIP_STYLE = {
  backgroundColor: "#111827",
  border: "1px solid #1e293b",
  borderRadius: "8px",
  color: "#f1f5f9",
  fontSize: "0.8rem",
};

function groupBySpecies(
  points: ScatterPoint[]
): Record<string, ScatterPoint[]> {
  const grouped: Record<string, ScatterPoint[]> = {};
  for (const point of points) {
    if (!grouped[point.species]) {
      grouped[point.species] = [];
    }
    grouped[point.species].push(point);
  }
  return grouped;
}

interface HistogramBin {
  range: string;
  setosa: number;
  versicolor: number;
  virginica: number;
}

function binDistributionData(
  points: DistributionPoint[],
  numBins = 10
): HistogramBin[] {
  if (points.length === 0) return [];

  let min = Infinity;
  let max = -Infinity;
  for (const pt of points) {
    if (pt.value < min) min = pt.value;
    if (pt.value > max) max = pt.value;
  }

  const span = max - min;
  const binWidth = span > 0 ? span / numBins : 1 / numBins;

  const bins: HistogramBin[] = Array.from({ length: numBins }, (_, i) => {
    const start = min + i * binWidth;
    const end = start + binWidth;
    return {
      range: `${start.toFixed(1)}–${end.toFixed(1)}`,
      setosa: 0,
      versicolor: 0,
      virginica: 0,
    };
  });

  for (const pt of points) {
    const idx =
      span > 0
        ? Math.min(numBins - 1, Math.max(0, Math.floor((pt.value - min) / binWidth)))
        : 0;
    const bin = bins[idx];
    if (pt.species === "setosa" || pt.species === "versicolor" || pt.species === "virginica") {
      bin[pt.species] += 1;
    }
  }

  return bins;
}

function getCorrelationCellStyle(value: number) {
  const intensity = Math.min(1, Math.abs(value)) * 0.7;
  const backgroundColor =
    value >= 0
      ? `rgba(59, 130, 246, ${intensity.toFixed(3)})`
      : `rgba(244, 63, 94, ${intensity.toFixed(3)})`;
  return {
    backgroundColor,
    color: Math.abs(value) > 0.45 ? "#f8fafc" : "#cbd5e1",
  };
}

export default function DataVisualization() {
  const [distributions, setDistributions] = useState<
    Record<string, DistributionPoint[]>
  >({});
  const [sepalScatter, setSepalScatter] = useState<ScatterPoint[]>([]);
  const [petalScatter, setPetalScatter] = useState<ScatterPoint[]>([]);
  const [correlation, setCorrelation] = useState<CorrelationMatrix | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      try {
        setLoading(true);
        setError(null);
        const [distData, sepalData, petalData, corrData] = await Promise.all([
          api.getDistributions(),
          api.getScatter("sepal length (cm)", "sepal width (cm)"),
          api.getScatter("petal length (cm)", "petal width (cm)"),
          api.getCorrelation(),
        ]);

        if (!cancelled) {
          setDistributions(distData);
          setSepalScatter(sepalData);
          setPetalScatter(petalData);
          setCorrelation(corrData);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to load visualizations"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchData();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner" aria-label="Loading visualizations" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card p-6 text-center">
        <p className="text-rose-400 font-medium">{error}</p>
      </div>
    );
  }

  const sepalGrouped = groupBySpecies(sepalScatter);
  const petalGrouped = groupBySpecies(petalScatter);

  const scatterConfigs = [
    {
      title: "Sepal Length vs Sepal Width",
      xLabel: "Sepal Length (cm)",
      yLabel: "Sepal Width (cm)",
      grouped: sepalGrouped,
    },
    {
      title: "Petal Length vs Petal Width",
      xLabel: "Petal Length (cm)",
      yLabel: "Petal Width (cm)",
      grouped: petalGrouped,
    },
  ];

  return (
    <div className="fade-in space-y-6">
      <div className="page-header">
        <h2 className="flex items-center gap-3">
          <BarChart3 className="w-7 h-7 text-blue-400" />
          Data Visualization Lab
        </h2>
        <p>
          Interactive visual exploration of Iris species balance, feature
          relationships, distributions, and correlations.
        </p>
      </div>

      {/* Section 1: Species Distribution */}
      <section className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-100">
            Species Distribution
          </h3>
          <span className="badge badge-blue">150 total samples</span>
        </div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart
            data={SPECIES_COUNTS}
            margin={{ top: 10, right: 24, left: 0, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: "#94a3b8" }} />
            <YAxis stroke="#94a3b8" tick={{ fill: "#94a3b8" }} />
            <Tooltip contentStyle={TOOLTIP_STYLE} />
            <Legend />
            <Bar dataKey="count" name="Sample Count" radius={[6, 6, 0, 0]}>
              {SPECIES_COUNTS.map((entry) => (
                <Cell
                  key={entry.name}
                  fill={SPECIES_COLORS[entry.name] ?? "#3b82f6"}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </section>

      {/* Section 2: Feature Scatter Plots */}
      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-slate-100">
          Feature Scatter Plots
        </h3>
        <div className="grid-2">
          {scatterConfigs.map(({ title, xLabel, yLabel, grouped }) => (
            <div key={title} className="glass-card p-6">
              <h4 className="text-base font-semibold text-slate-200 mb-4">
                {title}
              </h4>
              <ResponsiveContainer width="100%" height={300}>
                <ScatterChart
                  margin={{ top: 10, right: 20, bottom: 20, left: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    type="number"
                    dataKey="x"
                    name={xLabel}
                    domain={["auto", "auto"]}
                    stroke="#94a3b8"
                    tick={{ fill: "#94a3b8", fontSize: 12 }}
                  />
                  <YAxis
                    type="number"
                    dataKey="y"
                    name={yLabel}
                    domain={["auto", "auto"]}
                    stroke="#94a3b8"
                    tick={{ fill: "#94a3b8", fontSize: 12 }}
                  />
                  <Tooltip
                    cursor={{ strokeDasharray: "3 3" }}
                    contentStyle={TOOLTIP_STYLE}
                  />
                  <Legend />
                  {Object.entries(grouped).map(([species, points]) => (
                    <Scatter
                      key={species}
                      name={species}
                      data={points}
                      fill={SPECIES_COLORS[species] ?? "#3b82f6"}
                    />
                  ))}
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: Feature Distributions */}
      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-slate-100">
          Feature Distributions
        </h3>
        <div className="grid-2">
          {Object.entries(distributions).map(([feature, points]) => {
            const binnedData = binDistributionData(points, 10);
            return (
              <div key={feature} className="glass-card p-6">
                <h4 className="text-base font-semibold text-slate-200 mb-4 capitalize">
                  {feature}
                </h4>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart
                    data={binnedData}
                    margin={{ top: 10, right: 16, left: -12, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis
                      dataKey="range"
                      stroke="#94a3b8"
                      tick={{ fill: "#94a3b8", fontSize: 11 }}
                      angle={-25}
                      textAnchor="end"
                    />
                    <YAxis
                      stroke="#94a3b8"
                      tick={{ fill: "#94a3b8", fontSize: 12 }}
                    />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend />
                    {SPECIES_LIST.map((species) => (
                      <Bar
                        key={species}
                        dataKey={species}
                        stackId="species"
                        fill={SPECIES_COLORS[species]}
                        name={species}
                      />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 4: Correlation Heatmap */}
      {correlation && (
        <section className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slate-100">
              Correlation Heatmap
            </h3>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1.5">
                <span
                  className="inline-block w-3 h-3 rounded-sm"
                  style={{ backgroundColor: "rgba(59, 130, 246, 0.7)" }}
                />
                Positive
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="inline-block w-3 h-3 rounded-sm"
                  style={{ backgroundColor: "rgba(244, 63, 94, 0.7)" }}
                />
                Negative
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `150px repeat(${correlation.features.length}, minmax(90px, 1fr))`,
                gap: "2px",
              }}
            >
              {/* Top-left empty corner */}
              <div className="p-2" />

              {/* Column headers */}
              {correlation.features.map((feat) => (
                <div
                  key={`col-${feat}`}
                  className="p-2 text-xs font-semibold text-slate-300 text-center flex items-center justify-center bg-slate-900/60 rounded"
                >
                  {feat}
                </div>
              ))}

              {/* Matrix rows */}
              {correlation.features.map((rowFeat, rowIdx) => (
                <Fragment key={`row-group-${rowFeat}`}>
                  <div
                    className="p-2 text-xs font-semibold text-slate-300 flex items-center bg-slate-900/60 rounded"
                  >
                    {rowFeat}
                  </div>
                  {correlation.matrix[rowIdx]?.map((val, colIdx) => (
                    <div
                      key={`cell-${rowIdx}-${colIdx}`}
                      className="p-3 text-sm font-mono font-semibold text-center rounded flex items-center justify-center"
                      style={getCorrelationCellStyle(val)}
                      title={`${rowFeat} vs ${correlation.features[colIdx]}: ${val.toFixed(4)}`}
                    >
                      {val.toFixed(2)}
                    </div>
                  ))}
                </Fragment>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
