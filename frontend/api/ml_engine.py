"""
Machine Learning Engine - Iris Intelligence Lab
Handles model training, evaluation, prediction, and comparison.
"""

from __future__ import annotations

import time
import numpy as np
from dataclasses import dataclass, field
from typing import Any

from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.svm import SVC
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    classification_report,
)
from sklearn.inspection import permutation_importance


# ---------------------------------------------------------------------------
# Supported algorithm registry
# ---------------------------------------------------------------------------

ALGORITHM_DEFAULTS: dict[str, dict[str, Any]] = {
    "knn": {
        "label": "K-Nearest Neighbors",
        "params": {"n_neighbors": 5, "weights": "uniform", "metric": "minkowski"},
        "needs_scaling": True,
    },
    "decision_tree": {
        "label": "Decision Tree",
        "params": {"max_depth": None, "min_samples_split": 2, "criterion": "gini"},
        "needs_scaling": False,
    },
    "random_forest": {
        "label": "Random Forest",
        "params": {"n_estimators": 100, "max_depth": None, "min_samples_split": 2, "criterion": "gini"},
        "needs_scaling": False,
    },
    "svm": {
        "label": "Support Vector Machine",
        "params": {"C": 1.0, "kernel": "rbf", "gamma": "scale"},
        "needs_scaling": True,
    },
    "logistic_regression": {
        "label": "Logistic Regression",
        "params": {"C": 1.0, "max_iter": 200, "solver": "lbfgs"},
        "needs_scaling": True,
    },
}

ALGORITHM_DESCRIPTIONS: dict[str, dict[str, str]] = {
    "knn": {
        "how_it_works": (
            "K-Nearest Neighbors classifies a sample by finding the K closest data "
            "points in the training set and assigning the most common class among them. "
            "It uses distance metrics (e.g. Euclidean) to measure closeness."
        ),
        "strengths": (
            "Simple and intuitive; no assumptions about data distribution; works well "
            "for small datasets; adapts easily to multi-class problems."
        ),
        "limitations": (
            "Slow for large datasets (must compute distances to every training point); "
            "sensitive to irrelevant features and feature scaling; memory-intensive."
        ),
    },
    "decision_tree": {
        "how_it_works": (
            "A Decision Tree splits the data recursively based on feature thresholds "
            "that maximise class purity (e.g. using Gini impurity or entropy). The "
            "result is a tree of if-else rules that is easy to interpret."
        ),
        "strengths": (
            "Highly interpretable; handles both numerical and categorical data; "
            "no need for feature scaling; can capture nonlinear relationships."
        ),
        "limitations": (
            "Prone to overfitting, especially with deep trees; unstable — small "
            "data changes can produce a completely different tree; biased toward "
            "features with many levels."
        ),
    },
    "random_forest": {
        "how_it_works": (
            "Random Forest builds many decision trees on random subsets of the data "
            "and features, then aggregates their predictions via majority vote. This "
            "ensemble approach reduces overfitting and variance."
        ),
        "strengths": (
            "Robust and accurate; handles high-dimensional data; resistant to "
            "overfitting compared to a single tree; provides feature importance scores."
        ),
        "limitations": (
            "Less interpretable than a single tree; can be slow to train with many "
            "trees; requires more memory; may overfit on very noisy data."
        ),
    },
    "svm": {
        "how_it_works": (
            "Support Vector Machine finds the optimal hyperplane that separates classes "
            "with the maximum margin. It can use kernel functions (e.g. RBF) to handle "
            "non-linearly separable data by mapping to higher-dimensional spaces."
        ),
        "strengths": (
            "Effective in high-dimensional spaces; robust against overfitting in "
            "high-dimensional data; versatile through kernel selection."
        ),
        "limitations": (
            "Computationally expensive for large datasets; sensitive to feature "
            "scaling; requires careful tuning of C, kernel, and gamma; less "
            "interpretable than tree-based models."
        ),
    },
    "logistic_regression": {
        "how_it_works": (
            "Despite its name, Logistic Regression is a classification algorithm. "
            "It models the probability that a sample belongs to a class using the "
            "logistic (sigmoid) function. For multi-class problems it uses a "
            "one-vs-rest or softmax approach."
        ),
        "strengths": (
            "Fast to train; produces calibrated probability estimates; interpretable "
            "coefficients; works well when classes are linearly separable."
        ),
        "limitations": (
            "Assumes a linear decision boundary; may underperform with complex, "
            "nonlinear relationships; sensitive to outliers and multicollinearity."
        ),
    },
}


# ---------------------------------------------------------------------------
# Trained model container
# ---------------------------------------------------------------------------

@dataclass
class TrainedModel:
    """Container for a trained model and its metadata."""
    algorithm: str
    label: str
    model: Any
    scaler: StandardScaler | None
    params: dict[str, Any]
    test_size: float
    random_state: int
    accuracy: float
    precision: float
    recall: float
    f1: float
    confusion: list[list[int]]
    classification_report: dict
    cross_val_scores: list[float]
    cross_val_mean: float
    cross_val_std: float
    feature_importance: list[dict[str, Any]] | None
    training_time: float
    y_test: list[int]
    y_pred: list[int]
    target_names: list[str]


# ---------------------------------------------------------------------------
# ML Engine
# ---------------------------------------------------------------------------

class MLEngine:
    """Core machine learning engine that trains, evaluates, and predicts."""

    def __init__(self, X: np.ndarray, y: np.ndarray, feature_names: list[str], target_names: list[str]):
        self.X = X
        self.y = y
        self.feature_names = feature_names
        self.target_names = target_names
        self.trained_models: dict[str, TrainedModel] = {}

    # ------------------------------------------------------------------
    # Model factory
    # ------------------------------------------------------------------

    @staticmethod
    def _create_model(algorithm: str, params: dict[str, Any]) -> Any:
        """Instantiate a scikit-learn estimator from name + params."""
        clean = {k: v for k, v in params.items() if v is not None}

        if algorithm == "knn":
            return KNeighborsClassifier(**clean)
        elif algorithm == "decision_tree":
            return DecisionTreeClassifier(**clean)
        elif algorithm == "random_forest":
            return RandomForestClassifier(**clean)
        elif algorithm == "svm":
            return SVC(**clean, probability=True)
        elif algorithm == "logistic_regression":
            return LogisticRegression(**clean)
        else:
            raise ValueError(f"Unknown algorithm: {algorithm}")

    # ------------------------------------------------------------------
    # Training
    # ------------------------------------------------------------------

    def train(
        self,
        algorithm: str,
        params: dict[str, Any] | None = None,
        test_size: float = 0.2,
        random_state: int = 42,
        cv_folds: int = 5,
    ) -> dict[str, Any]:
        """Train a model, evaluate it, and persist it in memory."""
        if algorithm not in ALGORITHM_DEFAULTS:
            raise ValueError(
                f"Unknown algorithm '{algorithm}'. "
                f"Choose from: {list(ALGORITHM_DEFAULTS.keys())}"
            )

        meta = ALGORITHM_DEFAULTS[algorithm]
        merged_params = {**meta["params"], **(params or {})}

        # --- split -------------------------------------------------------
        X_train, X_test, y_train, y_test = train_test_split(
            self.X, self.y, test_size=test_size, random_state=random_state, stratify=self.y,
        )

        # --- scaling (optional) ------------------------------------------
        scaler = None
        if meta["needs_scaling"]:
            scaler = StandardScaler()
            X_train = scaler.fit_transform(X_train)
            X_test = scaler.transform(X_test)

        # --- fit ---------------------------------------------------------
        model = self._create_model(algorithm, merged_params)
        t0 = time.perf_counter()
        model.fit(X_train, y_train)
        training_time = round(time.perf_counter() - t0, 4)

        # --- predict -----------------------------------------------------
        y_pred = model.predict(X_test)

        # --- metrics -----------------------------------------------------
        acc = round(float(accuracy_score(y_test, y_pred)), 4)
        prec = round(float(precision_score(y_test, y_pred, average="weighted")), 4)
        rec = round(float(recall_score(y_test, y_pred, average="weighted")), 4)
        f1_val = round(float(f1_score(y_test, y_pred, average="weighted")), 4)
        cm = confusion_matrix(y_test, y_pred).tolist()
        cr = classification_report(y_test, y_pred, target_names=self.target_names, output_dict=True)
        # Round values in classification report
        for key in cr:
            if isinstance(cr[key], dict):
                cr[key] = {k: round(float(v), 4) for k, v in cr[key].items()}
            elif isinstance(cr[key], (int, float)):
                cr[key] = round(float(cr[key]), 4)

        # --- cross-validation -------------------------------------------
        X_cv = scaler.transform(self.X) if scaler else self.X
        cv_scores = cross_val_score(model, X_cv, self.y, cv=cv_folds, scoring="accuracy")
        cv_scores_list = [round(float(s), 4) for s in cv_scores]
        cv_mean = round(float(cv_scores.mean()), 4)
        cv_std = round(float(cv_scores.std()), 4)

        # --- feature importance ------------------------------------------
        feat_imp = self._compute_feature_importance(model, algorithm, X_test, y_test)

        # --- store -------------------------------------------------------
        trained = TrainedModel(
            algorithm=algorithm,
            label=meta["label"],
            model=model,
            scaler=scaler,
            params=merged_params,
            test_size=test_size,
            random_state=random_state,
            accuracy=acc,
            precision=prec,
            recall=rec,
            f1=f1_val,
            confusion=cm,
            classification_report=cr,
            cross_val_scores=cv_scores_list,
            cross_val_mean=cv_mean,
            cross_val_std=cv_std,
            feature_importance=feat_imp,
            training_time=training_time,
            y_test=y_test.tolist(),
            y_pred=y_pred.tolist(),
            target_names=self.target_names,
        )
        self.trained_models[algorithm] = trained

        return self._model_summary(trained)

    # ------------------------------------------------------------------
    # Feature importance
    # ------------------------------------------------------------------

    def _compute_feature_importance(
        self, model: Any, algorithm: str, X_test: np.ndarray, y_test: np.ndarray,
    ) -> list[dict[str, Any]] | None:
        """Compute feature importance via native attribute or permutation."""
        importances = None

        # Native attribute
        if hasattr(model, "feature_importances_"):
            importances = model.feature_importances_
        elif hasattr(model, "coef_"):
            # For logistic regression, use mean absolute coefficient across classes
            importances = np.mean(np.abs(model.coef_), axis=0)

        # Fallback: permutation importance
        if importances is None:
            try:
                perm = permutation_importance(model, X_test, y_test, n_repeats=10, random_state=42)
                importances = perm.importances_mean
            except Exception:
                return None

        return [
            {"feature": name, "importance": round(float(imp), 4)}
            for name, imp in zip(self.feature_names, importances)
        ]

    # ------------------------------------------------------------------
    # Prediction
    # ------------------------------------------------------------------

    def predict(
        self,
        algorithm: str,
        features: list[float],
    ) -> dict[str, Any]:
        """Predict species for a single observation."""
        if algorithm not in self.trained_models:
            raise ValueError(f"Model '{algorithm}' has not been trained yet.")

        tm = self.trained_models[algorithm]
        X_input = np.array(features).reshape(1, -1)

        if tm.scaler is not None:
            X_input = tm.scaler.transform(X_input)

        prediction = int(tm.model.predict(X_input)[0])
        species = self.target_names[prediction]

        # Probabilities (available for all our algorithms)
        probabilities = None
        if hasattr(tm.model, "predict_proba"):
            proba = tm.model.predict_proba(X_input)[0]
            probabilities = {
                self.target_names[i]: round(float(p), 4) for i, p in enumerate(proba)
            }

        # Simple feature-based explanation
        explanation = self._generate_explanation(features, species, tm)

        return {
            "predicted_class": prediction,
            "predicted_species": species,
            "probabilities": probabilities,
            "confidence": round(float(max(proba)), 4) if probabilities else None,
            "explanation": explanation,
            "algorithm": algorithm,
            "algorithm_label": tm.label,
            "input_features": {
                name: round(val, 2) for name, val in zip(self.feature_names, features)
            },
        }

    def _generate_explanation(
        self, features: list[float], species: str, tm: TrainedModel,
    ) -> str:
        """Generate a human-readable explanation of the prediction."""
        feature_vals = {name: val for name, val in zip(self.feature_names, features)}

        # Compute dataset means per species
        species_idx = self.target_names.index(species)
        species_mask = self.y == species_idx
        species_means = self.X[species_mask].mean(axis=0)
        overall_means = self.X.mean(axis=0)

        # Find most discriminating features
        discriminators = []
        for i, name in enumerate(self.feature_names):
            val = features[i]
            sp_mean = species_means[i]
            ov_mean = overall_means[i]
            diff_to_species = abs(val - sp_mean)
            diff_to_overall = abs(val - ov_mean)
            # Feature value is closer to its species mean than the overall mean
            if diff_to_species < diff_to_overall:
                discriminators.append((name, val, sp_mean))

        lines = [
            f"The model predicted **{species}** using the {tm.label} algorithm.",
        ]

        if discriminators:
            lines.append("Key reasons:")
            for name, val, sp_mean in discriminators[:3]:
                lines.append(
                    f"• {name} = {val:.1f} cm is close to the {species} average of {sp_mean:.1f} cm."
                )

        if tm.feature_importance:
            top = sorted(tm.feature_importance, key=lambda x: x["importance"], reverse=True)
            top_name = top[0]["feature"]
            lines.append(
                f"The most influential feature for this model is **{top_name}**."
            )

        return "\n".join(lines)

    # ------------------------------------------------------------------
    # Comparison & summaries
    # ------------------------------------------------------------------

    def _model_summary(self, tm: TrainedModel) -> dict[str, Any]:
        """Serialisable summary of a trained model."""
        return {
            "algorithm": tm.algorithm,
            "label": tm.label,
            "params": tm.params,
            "test_size": tm.test_size,
            "random_state": tm.random_state,
            "accuracy": tm.accuracy,
            "precision": tm.precision,
            "recall": tm.recall,
            "f1": tm.f1,
            "confusion_matrix": tm.confusion,
            "classification_report": tm.classification_report,
            "cross_val_scores": tm.cross_val_scores,
            "cross_val_mean": tm.cross_val_mean,
            "cross_val_std": tm.cross_val_std,
            "feature_importance": tm.feature_importance,
            "training_time": tm.training_time,
            "y_test": tm.y_test,
            "y_pred": tm.y_pred,
            "target_names": tm.target_names,
            "status": "trained",
        }

    def get_model_status(self, algorithm: str) -> dict[str, Any]:
        """Return the summary of a trained model, or not-trained status."""
        if algorithm in self.trained_models:
            return self._model_summary(self.trained_models[algorithm])
        return {"algorithm": algorithm, "status": "not_trained"}

    def get_all_statuses(self) -> list[dict[str, Any]]:
        """Status for every supported algorithm."""
        return [
            self.get_model_status(algo) for algo in ALGORITHM_DEFAULTS
        ]

    def compare_models(self) -> dict[str, Any]:
        """Compare metrics across all trained models."""
        trained = {k: v for k, v in self.trained_models.items()}
        if not trained:
            return {"message": "No models have been trained yet.", "models": []}

        comparison = []
        for algo, tm in trained.items():
            comparison.append({
                "algorithm": tm.algorithm,
                "label": tm.label,
                "accuracy": tm.accuracy,
                "precision": tm.precision,
                "recall": tm.recall,
                "f1": tm.f1,
                "cross_val_mean": tm.cross_val_mean,
                "cross_val_std": tm.cross_val_std,
                "training_time": tm.training_time,
            })

        best = max(comparison, key=lambda x: x["accuracy"])
        return {
            "models": comparison,
            "best_model": best["algorithm"],
            "best_model_label": best["label"],
            "best_accuracy": best["accuracy"],
        }

    def get_algorithm_info(self) -> list[dict[str, Any]]:
        """Return metadata for all supported algorithms."""
        result = []
        for algo, meta in ALGORITHM_DEFAULTS.items():
            desc = ALGORITHM_DESCRIPTIONS.get(algo, {})
            result.append({
                "algorithm": algo,
                "label": meta["label"],
                "default_params": meta["params"],
                "needs_scaling": meta["needs_scaling"],
                "is_trained": algo in self.trained_models,
                "how_it_works": desc.get("how_it_works", ""),
                "strengths": desc.get("strengths", ""),
                "limitations": desc.get("limitations", ""),
            })
        return result
