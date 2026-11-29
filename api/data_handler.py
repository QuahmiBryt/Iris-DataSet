"""
Data Handler Module - Iris Intelligence Lab
Handles loading, exploration, and statistical analysis of the Iris dataset.
"""

import io
import numpy as np
import pandas as pd
from sklearn.datasets import load_iris
from typing import Any


class DataHandler:
    """Manages the Iris dataset: loading, exploration, statistics, and export."""

    def __init__(self):
        self._iris = load_iris()
        self.feature_names = [name.replace(" (cm)", "").replace(" ", "_") for name in self._iris.feature_names]
        self.feature_labels = list(self._iris.feature_names)
        self.target_names = list(self._iris.target_names)
        self.df = pd.DataFrame(
            data=self._iris.data,
            columns=self.feature_labels,
        )
        self.df["species"] = pd.Categorical.from_codes(
            self._iris.target, self.target_names
        )

    # ------------------------------------------------------------------
    # Dataset information
    # ------------------------------------------------------------------

    def get_dataset_info(self) -> dict[str, Any]:
        """Return high-level dataset metadata."""
        return {
            "n_rows": int(self.df.shape[0]),
            "n_features": int(self.df.shape[1] - 1),  # exclude target
            "feature_names": self.feature_labels,
            "target_names": self.target_names,
            "species_counts": self.df["species"].value_counts().to_dict(),
            "dtypes": {col: str(dtype) for col, dtype in self.df.dtypes.items()},
            "description": (
                "The Iris dataset contains 150 observations of iris flowers "
                "with 4 numerical features (sepal length, sepal width, petal length, "
                "petal width) measured in centimeters. The target variable is the "
                "species of iris flower: setosa, versicolor, or virginica."
            ),
            "feature_descriptions": {
                "sepal length (cm)": "Length of the sepal in centimeters",
                "sepal width (cm)": "Width of the sepal in centimeters",
                "petal length (cm)": "Length of the petal in centimeters",
                "petal width (cm)": "Width of the petal in centimeters",
                "species": "Target variable — Iris species (setosa, versicolor, virginica)",
            },
        }

    def get_records(
        self,
        page: int = 1,
        page_size: int = 10,
        search: str | None = None,
    ) -> dict[str, Any]:
        """Return paginated (and optionally filtered) dataset records."""
        df = self.df.copy()
        if search:
            mask = df.apply(
                lambda row: row.astype(str).str.contains(search, case=False).any(),
                axis=1,
            )
            df = df[mask]

        total = len(df)
        start = (page - 1) * page_size
        end = start + page_size
        records = df.iloc[start:end]

        return {
            "records": records.reset_index().rename(columns={"index": "id"}).to_dict(orient="records"),
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": max(1, -(-total // page_size)),
        }

    def get_head(self, n: int = 5) -> list[dict]:
        """Return the first *n* records."""
        return (
            self.df.head(n)
            .reset_index()
            .rename(columns={"index": "id"})
            .to_dict(orient="records")
        )

    # ------------------------------------------------------------------
    # Quality checks
    # ------------------------------------------------------------------

    def get_quality_report(self) -> dict[str, Any]:
        """Check for missing values and duplicate rows."""
        return {
            "missing_values": self.df.isnull().sum().to_dict(),
            "total_missing": int(self.df.isnull().sum().sum()),
            "duplicate_rows": int(self.df.duplicated().sum()),
            "total_rows": int(len(self.df)),
        }

    # ------------------------------------------------------------------
    # Statistics
    # ------------------------------------------------------------------

    def get_statistics(self) -> dict[str, Any]:
        """Return descriptive statistics for each numerical feature."""
        numeric = self.df.select_dtypes(include=[np.number])
        stats = numeric.describe().T
        stats["median"] = numeric.median()
        stats = stats[["count", "mean", "std", "min", "25%", "50%", "75%", "max", "median"]]
        return {
            col: {k: round(float(v), 4) for k, v in row.items()}
            for col, row in stats.iterrows()
        }

    def get_correlation_matrix(self) -> dict[str, Any]:
        """Return the Pearson correlation matrix for numerical features."""
        numeric = self.df.select_dtypes(include=[np.number])
        corr = numeric.corr()
        return {
            "features": list(corr.columns),
            "matrix": [[round(float(v), 4) for v in row] for row in corr.values],
        }

    # ------------------------------------------------------------------
    # Visualisation helpers (data for frontend charts)
    # ------------------------------------------------------------------

    def get_feature_distributions(self) -> dict[str, list[dict]]:
        """Return per-species feature value lists for histogram / box plots."""
        result = {}
        for feature in self.feature_labels:
            data_points = []
            for _, row in self.df.iterrows():
                data_points.append({
                    "value": round(float(row[feature]), 2),
                    "species": row["species"],
                })
            result[feature] = data_points
        return result

    def get_scatter_data(self, x_feature: str, y_feature: str) -> list[dict]:
        """Return scatter-plot data for two features, coloured by species."""
        return [
            {
                "x": round(float(row[x_feature]), 2),
                "y": round(float(row[y_feature]), 2),
                "species": row["species"],
            }
            for _, row in self.df.iterrows()
        ]

    def get_pairwise_data(self) -> dict[str, Any]:
        """Return data for all pairwise feature scatter plots."""
        pairs = []
        features = self.feature_labels
        for i, f1 in enumerate(features):
            for f2 in features[i + 1:]:
                pairs.append({
                    "x_feature": f1,
                    "y_feature": f2,
                    "data": self.get_scatter_data(f1, f2),
                })
        return {"pairs": pairs}

    # ------------------------------------------------------------------
    # Export
    # ------------------------------------------------------------------

    def to_csv(self) -> str:
        """Export the full dataset as a CSV string."""
        buf = io.StringIO()
        self.df.to_csv(buf, index=False)
        return buf.getvalue()

    # ------------------------------------------------------------------
    # Raw data for ML engine
    # ------------------------------------------------------------------

    def get_features_and_target(self) -> tuple[np.ndarray, np.ndarray]:
        """Return (X, y) numpy arrays for model training."""
        return self._iris.data, self._iris.target
