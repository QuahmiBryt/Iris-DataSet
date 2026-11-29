import { useEffect, useState } from 'react';
import { Flower2, Sparkles, FlaskConical, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import type { AlgorithmInfo, ModelStatus, PredictionResult } from '../types';

const SPECIES_COLORS: Record<string, string> = {
  setosa: '#3b82f6',
  versicolor: '#8b5cf6',
  virginica: '#10b981',
};

interface SamplePreset {
  label: string;
  species: string;
  sepalLength: number;
  sepalWidth: number;
  petalLength: number;
  petalWidth: number;
}

const SAMPLE_PREDICTIONS: SamplePreset[] = [
  {
    label: 'Typical Setosa',
    species: 'setosa',
    sepalLength: 5.0,
    sepalWidth: 3.4,
    petalLength: 1.5,
    petalWidth: 0.2,
  },
  {
    label: 'Typical Versicolor',
    species: 'versicolor',
    sepalLength: 5.9,
    sepalWidth: 2.8,
    petalLength: 4.3,
    petalWidth: 1.3,
  },
  {
    label: 'Typical Virginica',
    species: 'virginica',
    sepalLength: 6.6,
    sepalWidth: 3.0,
    petalLength: 5.5,
    petalWidth: 2.0,
  },
];

function getSpeciesColor(species: string): string {
  const normalized = species.toLowerCase().replace(/^iris-/, '');
  return SPECIES_COLORS[normalized] ?? '#3b82f6';
}

function renderFormattedExplanation(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="text-[var(--text-primary)] font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function FlowerPrediction() {
  const [sepalLength, setSepalLength] = useState<number>(5.8);
  const [sepalWidth, setSepalWidth] = useState<number>(3.0);
  const [petalLength, setPetalLength] = useState<number>(4.3);
  const [petalWidth, setPetalWidth] = useState<number>(1.3);
  const [selectedAlgo, setSelectedAlgo] = useState<string>('');
  const [algorithms, setAlgorithms] = useState<AlgorithmInfo[]>([]);
  const [modelStatuses, setModelStatuses] = useState<ModelStatus[]>([]);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [predicting, setPredicting] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    let active = true;
    async function loadInitialData() {
      setLoading(true);
      setError('');
      try {
        const [algos, statuses] = await Promise.all([
          api.getAlgorithms(),
          api.getModelStatuses(),
        ]);
        if (!active) return;
        setAlgorithms(algos);
        setModelStatuses(statuses);

        const firstTrained = statuses.find((s) => s.status !== 'not_trained');
        if (firstTrained) {
          setSelectedAlgo(firstTrained.algorithm);
        }
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load models');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadInitialData();
    return () => {
      active = false;
    };
  }, []);

  const trainedModels = modelStatuses.filter((m) => m.status !== 'not_trained');

  const getAlgorithmLabel = (algoKey: string) => {
    const info = algorithms.find((a) => a.algorithm === algoKey);
    const statusInfo = modelStatuses.find((m) => m.algorithm === algoKey);
    return info?.label ?? statusInfo?.label ?? algoKey;
  };

  const handlePredict = async () => {
    if (!selectedAlgo) return;
    setPredicting(true);
    setError('');
    try {
      const prediction = await api.predict({
        algorithm: selectedAlgo,
        sepal_length: sepalLength,
        sepal_width: sepalWidth,
        petal_length: petalLength,
        petal_width: petalWidth,
      });
      setResult(prediction);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prediction failed');
    } finally {
      setPredicting(false);
    }
  };

  const applySample = (sample: SamplePreset) => {
    setSepalLength(sample.sepalLength);
    setSepalWidth(sample.sepalWidth);
    setPetalLength(sample.petalLength);
    setPetalWidth(sample.petalWidth);
  };

  const featureInputs = [
    {
      id: 'sepal-length',
      label: 'Sepal Length (cm)',
      value: sepalLength,
      setter: setSepalLength,
      min: 4.0,
      max: 8.0,
      step: 0.1,
    },
    {
      id: 'sepal-width',
      label: 'Sepal Width (cm)',
      value: sepalWidth,
      setter: setSepalWidth,
      min: 2.0,
      max: 4.5,
      step: 0.1,
    },
    {
      id: 'petal-length',
      label: 'Petal Length (cm)',
      value: petalLength,
      setter: setPetalLength,
      min: 1.0,
      max: 7.0,
      step: 0.1,
    },
    {
      id: 'petal-width',
      label: 'Petal Width (cm)',
      value: petalWidth,
      setter: setPetalWidth,
      min: 0.1,
      max: 2.5,
      step: 0.1,
    },
  ];

  const sortedProbabilities = result?.probabilities
    ? Object.entries(result.probabilities).sort(([, a], [, b]) => b - a)
    : [];

  const resultColor = result ? getSpeciesColor(result.predicted_species) : '#3b82f6';
  const confidencePercent =
    result?.confidence !== null && result?.confidence !== undefined
      ? Math.round(result.confidence * 1000) / 10
      : null;

  return (
    <div className="fade-in space-y-6">
      <div className="page-header">
        <h2>Flower Prediction</h2>
        <p>
          Adjust sepal and petal measurements to classify an Iris flower using your trained
          machine learning models.
        </p>
      </div>

      {error && (
        <div
          className="glass-card p-4 border-rose-500/40 bg-rose-500/10 text-rose-300 text-sm"
          role="alert"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="glass-card p-8 flex items-center justify-center gap-3">
          <div className="spinner" />
          <span className="text-[var(--text-secondary)]">Loading trained models...</span>
        </div>
      ) : trainedModels.length === 0 ? (
        <div className="glass-card p-8 text-center space-y-3">
          <FlaskConical className="w-10 h-10 mx-auto text-[var(--accent-amber)]" />
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            No Trained Models Available
          </h3>
          <p className="text-[var(--text-secondary)]">
            Please train at least one model first
          </p>
        </div>
      ) : (
        <div className="grid-2 items-start">
          {/* LEFT: Flower Measurements */}
          <div className="glass-card p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
              <div className="flex items-center gap-2.5">
                <Flower2 className="w-5 h-5 text-[var(--accent-blue)]" />
                <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                  Flower Measurements
                </h3>
              </div>
              <span className="badge badge-blue">
                {trainedModels.length} trained {trainedModels.length === 1 ? 'model' : 'models'}
              </span>
            </div>

            {/* Algorithm Selector */}
            <div className="space-y-2">
              <label
                htmlFor="algorithm-select"
                className="block text-sm font-medium text-[var(--text-secondary)]"
              >
                Trained Model
              </label>
              <select
                id="algorithm-select"
                className="input-field"
                value={selectedAlgo}
                onChange={(e) => setSelectedAlgo(e.target.value)}
              >
                {trainedModels.map((model) => (
                  <option key={model.algorithm} value={model.algorithm}>
                    {getAlgorithmLabel(model.algorithm)}
                  </option>
                ))}
              </select>
            </div>

            {/* 4 Feature Inputs */}
            <div className="space-y-5">
              {featureInputs.map((feature) => (
                <div key={feature.id} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <label
                      htmlFor={feature.id}
                      className="font-medium text-[var(--text-primary)]"
                    >
                      {feature.label}
                    </label>
                    <span className="font-mono text-[var(--accent-cyan)] font-semibold">
                      {feature.value.toFixed(1)}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      id={feature.id}
                      type="range"
                      min={feature.min}
                      max={feature.max}
                      step={feature.step}
                      value={feature.value}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!Number.isNaN(val)) feature.setter(val);
                      }}
                      className="flex-1"
                    />
                    <input
                      type="number"
                      min={feature.min}
                      max={feature.max}
                      step={feature.step}
                      value={feature.value}
                      aria-label={`${feature.label} numeric input`}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!Number.isNaN(val)) {
                          const clamped = Math.min(feature.max, Math.max(feature.min, val));
                          feature.setter(clamped);
                        }
                      }}
                      className="input-field !w-20 text-center font-mono"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Predict Button */}
            <button
              type="button"
              onClick={handlePredict}
              disabled={predicting || !selectedAlgo}
              className="btn-primary w-full justify-center py-3"
            >
              <Flower2 className="w-4 h-4" />
              {predicting ? 'Predicting...' : 'Predict Species'}
            </button>

            {/* Sample Predictions */}
            <div className="pt-4 border-t border-[var(--border-color)] space-y-3">
              <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)]">
                <FlaskConical className="w-4 h-4 text-[var(--accent-violet)]" />
                <span>Sample Predictions</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SAMPLE_PREDICTIONS.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => applySample(sample)}
                    className="btn-secondary text-xs !px-3 !py-2"
                  >
                    <span>{sample.label}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT: Prediction Result */}
          {result && (
            <div className="glass-card p-6 space-y-6 fade-in">
              <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-5 h-5" style={{ color: resultColor }} />
                  <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                    Prediction Result
                  </h3>
                </div>
                <span className="badge badge-violet">{result.algorithm_label}</span>
              </div>

              {/* Large Species Name */}
              <div className="stat-card flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[var(--text-muted)] mb-1">
                    Predicted Species
                  </p>
                  <div className="flex items-center gap-2.5">
                    <Sparkles className="w-7 h-7" style={{ color: resultColor }} />
                    <span
                      className="text-3xl font-extrabold capitalize tracking-tight"
                      style={{ color: resultColor }}
                    >
                      {result.predicted_species}
                    </span>
                  </div>
                </div>
              </div>

              {/* Confidence */}
              {confidencePercent !== null && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-[var(--text-secondary)]">Confidence</span>
                    <span className="font-bold font-mono" style={{ color: resultColor }}>
                      {confidencePercent.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-[var(--bg-secondary)] overflow-hidden border border-[var(--border-color)]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, Math.max(0, confidencePercent))}%`,
                        backgroundColor: resultColor,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Probability Distribution */}
              {sortedProbabilities.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-[var(--text-secondary)]">
                    Probability Distribution
                  </h4>
                  <div className="space-y-3">
                    {sortedProbabilities.map(([species, prob]) => {
                      const pct = Math.round(prob * 1000) / 10;
                      const barColor = getSpeciesColor(species);
                      return (
                        <div key={species} className="space-y-1">
                          <div className="flex items-center justify-between text-sm">
                            <span className="capitalize font-medium text-[var(--text-primary)]">
                              {species}
                            </span>
                            <span className="font-mono text-xs text-[var(--text-secondary)]">
                              {pct.toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-[var(--bg-secondary)] overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${Math.min(100, Math.max(0, pct))}%`,
                                backgroundColor: barColor,
                              }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Explanation */}
              {result.explanation && (
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-[var(--text-secondary)]">
                    Explanation
                  </h4>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)] bg-[var(--bg-secondary)]/70 p-4 rounded-xl border border-[var(--border-color)]">
                    {renderFormattedExplanation(result.explanation)}
                  </p>
                </div>
              )}

              {/* Input Summary */}
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-[var(--text-secondary)]">
                  Input Summary
                </h4>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    {
                      label: 'Sepal Length',
                      val:
                        result.input_features?.sepal_length ??
                        result.input_features?.['sepal length (cm)'] ??
                        sepalLength,
                    },
                    {
                      label: 'Sepal Width',
                      val:
                        result.input_features?.sepal_width ??
                        result.input_features?.['sepal width (cm)'] ??
                        sepalWidth,
                    },
                    {
                      label: 'Petal Length',
                      val:
                        result.input_features?.petal_length ??
                        result.input_features?.['petal length (cm)'] ??
                        petalLength,
                    },
                    {
                      label: 'Petal Width',
                      val:
                        result.input_features?.petal_width ??
                        result.input_features?.['petal width (cm)'] ??
                        petalWidth,
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] text-xs"
                    >
                      <span className="text-[var(--text-secondary)]">{item.label}</span>
                      <span className="font-mono font-semibold text-[var(--text-primary)]">
                        {Number(item.val).toFixed(1)} cm
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
