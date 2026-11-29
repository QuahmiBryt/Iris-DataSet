import { useEffect, useRef, useState } from "react";
import {
  Database,
  Download,
  Search,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  Shield,
  CheckCircle2,
} from "lucide-react";
import { api } from "../services/api";
import type {
  DatasetInfo,
  DatasetRecord,
  PaginatedRecords,
  QualityReport,
} from "../types";

const SPECIES_BADGE_CLASS: Record<string, string> = {
  setosa: "badge badge-blue",
  versicolor: "badge badge-violet",
  virginica: "badge badge-green",
};

const FEATURE_COLUMNS: Array<keyof DatasetRecord> = [
  "sepal length (cm)",
  "sepal width (cm)",
  "petal length (cm)",
  "petal width (cm)",
];

const STAT_COLUMNS = [
  { key: "mean", label: "Mean" },
  { key: "median", label: "Median" },
  { key: "std", label: "Std" },
  { key: "min", label: "Min" },
  { key: "25%", label: "25%" },
  { key: "50%", label: "50%" },
  { key: "75%", label: "75%" },
  { key: "max", label: "Max" },
] as const;

function renderRecordRows(rows: DatasetRecord[]) {
  if (rows.length === 0) {
    return (
      <tr>
        <td
          colSpan={6}
          className="text-center py-8"
          style={{ color: "var(--text-muted)" }}
        >
          No matching records found.
        </td>
      </tr>
    );
  }

  return rows.map((row) => (
    <tr key={row.id}>
      <td style={{ color: "var(--text-muted)" }}>{row.id}</td>
      {FEATURE_COLUMNS.map((col) => (
        <td key={col}>{Number(row[col]).toFixed(1)}</td>
      ))}
      <td>
        <span className={SPECIES_BADGE_CLASS[row.species] ?? "badge badge-blue"}>
          {row.species}
        </span>
      </td>
    </tr>
  ));
}

export default function DatasetExplorer() {
  const [info, setInfo] = useState<DatasetInfo | null>(null);
  const [quality, setQuality] = useState<QualityReport | null>(null);
  const [statistics, setStatistics] = useState<Record<
    string,
    Record<string, number>
  > | null>(null);
  const [records, setRecords] = useState<PaginatedRecords | null>(null);
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [search, setSearch] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [recordsLoading, setRecordsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const lastRecordsQuery = useRef<string>("1|10|");

  useEffect(() => {
    let active = true;

    async function fetchInitialData() {
      setLoading(true);
      setError(null);
      try {
        const [infoRes, qualityRes, statsRes, recordsRes] = await Promise.all([
          api.getDatasetInfo(),
          api.getQuality(),
          api.getStatistics(),
          api.getRecords(1, 10),
        ]);
        if (!active) return;
        setInfo(infoRes);
        setQuality(qualityRes);
        setStatistics(statsRes);
        setRecords(recordsRes);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load dataset data"
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchInitialData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const queryKey = `${page}|${pageSize}|${search}`;
    if (queryKey === lastRecordsQuery.current) {
      return;
    }
    lastRecordsQuery.current = queryKey;

    let active = true;

    async function fetchRecordsPage() {
      setRecordsLoading(true);
      try {
        const res = await api.getRecords(page, pageSize, search || undefined);
        if (!active) return;
        setRecords(res);
      } catch (err) {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load dataset records"
        );
      } finally {
        if (active) setRecordsLoading(false);
      }
    }

    fetchRecordsPage();
    return () => {
      active = false;
    };
  }, [page, pageSize, search]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="spinner" />
        <p style={{ color: "var(--text-secondary)" }}>
          Loading Iris dataset explorer...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="glass-card p-6"
        style={{ borderColor: "rgba(244, 63, 94, 0.4)" }}
      >
        <h3
          className="text-lg font-semibold mb-2"
          style={{ color: "var(--accent-rose)" }}
        >
          Error Loading Dataset
        </h3>
        <p style={{ color: "var(--text-secondary)" }}>{error}</p>
      </div>
    );
  }

  const firstFiveRecords = records?.records.slice(0, 5) ?? [];
  const totalPages = records?.total_pages ?? 1;

  return (
    <div className="space-y-6 fade-in">
      {/* Page Header */}
      <div className="page-header flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-3">
            <Database size={28} style={{ color: "var(--accent-blue)" }} />
            Dataset Explorer
          </h2>
          <p>
            Inspect the Iris dataset structure, data quality, records, and
            summary statistics.
          </p>
        </div>
        <a
          href={api.downloadCSV()}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary"
        >
          <Download size={16} />
          Download CSV
        </a>
      </div>

      {/* Section 1: Dataset Overview */}
      {info && (
        <section className="glass-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Database size={18} style={{ color: "var(--accent-cyan)" }} />
              Dataset Overview
            </h3>
            <span className="badge badge-blue">
              {info.n_rows} &times; {info.n_features}
            </span>
          </div>

          <p
            className="text-sm leading-relaxed mb-5"
            style={{ color: "var(--text-secondary)" }}
          >
            {info.description}
          </p>

          <div>
            <h4
              className="text-xs font-semibold uppercase tracking-wider mb-3"
              style={{ color: "var(--text-muted)" }}
            >
              Feature Descriptions &amp; Data Types
            </h4>
            <div className="space-y-2">
              {Object.entries(info.feature_descriptions).map(
                ([feature, desc]) => (
                  <div
                    key={feature}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg"
                    style={{
                      background: "rgba(17, 24, 39, 0.65)",
                      border: "1px solid var(--border-color)",
                    }}
                  >
                    <div>
                      <span className="font-medium text-sm">{feature}</span>
                      <p
                        className="text-xs mt-0.5"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {desc}
                      </p>
                    </div>
                    <span className="badge badge-violet">
                      {info.dtypes[feature] ?? "unknown"}
                    </span>
                  </div>
                )
              )}
            </div>
          </div>
        </section>
      )}

      {/* Section 2: Data Quality */}
      {quality && (
        <section>
          <h3 className="text-lg font-bold mb-3">Data Quality</h3>
          <div className="grid-2">
            <div className="stat-card flex items-center justify-between gap-4">
              <div>
                <p
                  className="text-xs uppercase tracking-wider font-semibold"
                  style={{ color: "var(--text-muted)" }}
                >
                  Missing Values
                </p>
                <p className="text-3xl font-bold mt-1">
                  {quality.total_missing}
                </p>
                <p
                  className="text-xs mt-1"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Across {quality.total_rows} total rows
                </p>
              </div>
              <div
                className="p-3 rounded-xl"
                style={{ background: "rgba(16, 185, 129, 0.12)" }}
              >
                <Shield size={28} style={{ color: "var(--accent-emerald)" }} />
              </div>
            </div>

            <div className="stat-card flex items-center justify-between gap-4">
              <div>
                <p
                  className="text-xs uppercase tracking-wider font-semibold"
                  style={{ color: "var(--text-muted)" }}
                >
                  Duplicate Rows
                </p>
                <p className="text-3xl font-bold mt-1">
                  {quality.duplicate_rows}
                </p>
                <p
                  className="text-xs mt-1"
                  style={{ color: "var(--text-secondary)" }}
                >
                  Exact row duplicates detected
                </p>
              </div>
              <div
                className="p-3 rounded-xl"
                style={{ background: "rgba(59, 130, 246, 0.12)" }}
              >
                <CheckCircle2
                  size={28}
                  style={{ color: "var(--accent-blue)" }}
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Section 3: First 5 Records */}
      <section className="glass-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <FileSpreadsheet
              size={18}
              style={{ color: "var(--accent-violet)" }}
            />
            First 5 Records
          </h3>
          <span
            className="text-xs"
            style={{ color: "var(--text-muted)" }}
          >
            Preview of loaded records
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Sepal Length (cm)</th>
                <th>Sepal Width (cm)</th>
                <th>Petal Length (cm)</th>
                <th>Petal Width (cm)</th>
                <th>Species</th>
              </tr>
            </thead>
            <tbody>{renderRecordRows(firstFiveRecords)}</tbody>
          </table>
        </div>
      </section>

      {/* Section 4: Full Dataset */}
      <section className="glass-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <h3 className="text-lg font-bold">Full Dataset</h3>
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-72">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: "var(--text-muted)" }}
              />
              <input
                type="text"
                className="input-field"
                style={{ paddingLeft: "2.25rem" }}
                placeholder="Search records or species..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>

            <select
              className="input-field"
              style={{ width: "auto" }}
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              aria-label="Rows per page"
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
              <option value={100}>100 / page</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Sepal Length (cm)</th>
                <th>Sepal Width (cm)</th>
                <th>Petal Length (cm)</th>
                <th>Petal Width (cm)</th>
                <th>Species</th>
              </tr>
            </thead>
            <tbody>
              {recordsLoading ? (
                <tr>
                  <td colSpan={6} className="py-8">
                    <div className="flex justify-center">
                      <div className="spinner" />
                    </div>
                  </td>
                </tr>
              ) : (
                renderRecordRows(records?.records ?? [])
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 mt-5 pt-4 border-t border-[var(--border-color)]">
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            Showing {records?.records.length ?? 0} of {records?.total ?? 0}{" "}
            records
          </span>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="btn-secondary"
              disabled={page <= 1 || recordsLoading}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span
              className="text-sm font-medium"
              style={{ color: "var(--text-secondary)" }}
            >
              Page {page} of {totalPages}
            </span>

            <button
              type="button"
              className="btn-secondary"
              disabled={page >= totalPages || recordsLoading}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Section 5: Statistical Summary */}
      {statistics && (
        <section className="glass-card p-6">
          <h3 className="text-lg font-bold mb-4">Statistical Summary</h3>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  {STAT_COLUMNS.map((col) => (
                    <th key={col.key}>{col.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(statistics).map(([feature, stats]) => (
                  <tr key={feature}>
                    <td className="font-medium">{feature}</td>
                    {STAT_COLUMNS.map((col) => (
                      <td key={col.key}>
                        {stats[col.key] !== undefined
                          ? Number(stats[col.key]).toFixed(4)
                          : "-"}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
