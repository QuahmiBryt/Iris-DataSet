"""
FastAPI Backend - Iris Intelligence Lab
REST API for ML training, evaluation, prediction, and dataset exploration.
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
import io
import sys
from pathlib import Path

# Ensure local api modules can be imported in serverless environments
api_dir = str(Path(__file__).resolve().parent)
if api_dir not in sys.path:
    sys.path.insert(0, api_dir)

from data_handler import DataHandler
from ml_engine import MLEngine, ALGORITHM_DEFAULTS

# ---------------------------------------------------------------------------
# Initialise
# ---------------------------------------------------------------------------

app = FastAPI(
    title="Iris Intelligence Lab API",
    description="Machine Learning API for Iris flower classification",
    version="1.0.0",
)

from starlette.middleware.base import BaseHTTPMiddleware

class APIPrefixMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        if not request.url.path.startswith("/api") and not request.url.path.endswith(("docs", "openapi.json")):
            request.scope["path"] = "/api" + request.scope["path"]
        return await call_next(request)

app.add_middleware(APIPrefixMiddleware)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Singletons
data_handler = DataHandler()
X, y = data_handler.get_features_and_target()
ml_engine = MLEngine(
    X=X,
    y=y,
    feature_names=data_handler.feature_labels,
    target_names=data_handler.target_names,
)


# ---------------------------------------------------------------------------
# Pydantic schemas
# ---------------------------------------------------------------------------

class TrainRequest(BaseModel):
    algorithm: str = Field(..., description="Algorithm key: knn, decision_tree, random_forest, svm, logistic_regression")
    params: dict | None = Field(None, description="Optional hyperparameters to override defaults")
    test_size: float = Field(0.2, ge=0.1, le=0.5, description="Fraction of data for testing")
    random_state: int = Field(42, ge=0, description="Random seed for reproducibility")
    cv_folds: int = Field(5, ge=2, le=20, description="Number of cross-validation folds")


class PredictRequest(BaseModel):
    algorithm: str = Field(..., description="Algorithm key of the trained model to use")
    sepal_length: float = Field(..., ge=0.1, le=10.0, description="Sepal length in cm")
    sepal_width: float = Field(..., ge=0.1, le=10.0, description="Sepal width in cm")
    petal_length: float = Field(..., ge=0.1, le=10.0, description="Petal length in cm")
    petal_width: float = Field(..., ge=0.1, le=10.0, description="Petal width in cm")


# ---------------------------------------------------------------------------
# Health
# ---------------------------------------------------------------------------

@app.get("/api/health")
def health():
    return {"status": "ok", "app": "Iris Intelligence Lab"}


# ---------------------------------------------------------------------------
# Dataset endpoints
# ---------------------------------------------------------------------------

@app.get("/api/dataset/info")
def dataset_info():
    """High-level dataset metadata."""
    return data_handler.get_dataset_info()


@app.get("/api/dataset/records")
def dataset_records(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=150),
    search: str | None = Query(None),
):
    """Paginated dataset records with optional search."""
    return data_handler.get_records(page=page, page_size=page_size, search=search)


@app.get("/api/dataset/head")
def dataset_head(n: int = Query(5, ge=1, le=150)):
    """First n records."""
    return data_handler.get_head(n)


@app.get("/api/dataset/quality")
def dataset_quality():
    """Missing-value and duplicate check."""
    return data_handler.get_quality_report()


@app.get("/api/dataset/statistics")
def dataset_statistics():
    """Descriptive statistics for all numerical features."""
    return data_handler.get_statistics()


@app.get("/api/dataset/correlation")
def dataset_correlation():
    """Pearson correlation matrix."""
    return data_handler.get_correlation_matrix()


@app.get("/api/dataset/distributions")
def dataset_distributions():
    """Feature value distributions grouped by species."""
    return data_handler.get_feature_distributions()


@app.get("/api/dataset/scatter")
def dataset_scatter(
    x: str = Query("sepal length (cm)"),
    y: str = Query("sepal width (cm)"),
):
    """Scatter plot data for two features."""
    try:
        return data_handler.get_scatter_data(x, y)
    except KeyError:
        raise HTTPException(status_code=400, detail=f"Invalid feature names: {x}, {y}")


@app.get("/api/dataset/pairwise")
def dataset_pairwise():
    """Pairwise scatter data for all feature combinations."""
    return data_handler.get_pairwise_data()


@app.get("/api/dataset/download")
def dataset_download():
    """Download the full dataset as CSV."""
    csv = data_handler.to_csv()
    return StreamingResponse(
        io.BytesIO(csv.encode()),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=iris_dataset.csv"},
    )


# ---------------------------------------------------------------------------
# ML endpoints
# ---------------------------------------------------------------------------

@app.get("/api/algorithms")
def list_algorithms():
    """List all supported algorithms with metadata and descriptions."""
    return ml_engine.get_algorithm_info()


@app.post("/api/models/train")
def train_model(req: TrainRequest):
    """Train a model with the specified algorithm and parameters."""
    try:
        result = ml_engine.train(
            algorithm=req.algorithm,
            params=req.params,
            test_size=req.test_size,
            random_state=req.random_state,
            cv_folds=req.cv_folds,
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Training failed: {str(e)}")


@app.get("/api/models/status")
def model_statuses():
    """Get training status and metrics for all algorithms."""
    return ml_engine.get_all_statuses()


@app.get("/api/models/{algorithm}/evaluate")
def evaluate_model(algorithm: str):
    """Get evaluation metrics for a specific trained model."""
    status = ml_engine.get_model_status(algorithm)
    if status.get("status") == "not_trained":
        raise HTTPException(status_code=404, detail=f"Model '{algorithm}' has not been trained yet.")
    return status


@app.get("/api/models/compare")
def compare_models():
    """Compare all trained models side by side."""
    return ml_engine.compare_models()


@app.post("/api/models/predict")
def predict(req: PredictRequest):
    """Generate a prediction for the given flower measurements."""
    try:
        result = ml_engine.predict(
            algorithm=req.algorithm,
            features=[req.sepal_length, req.sepal_width, req.petal_length, req.petal_width],
        )
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")


@app.post("/api/models/train-all")
def train_all_models(
    test_size: float = Query(0.2, ge=0.1, le=0.5),
    random_state: int = Query(42, ge=0),
    cv_folds: int = Query(5, ge=2, le=20),
):
    """Train all five algorithms with default hyperparameters."""
    results = {}
    for algo in ALGORITHM_DEFAULTS:
        try:
            results[algo] = ml_engine.train(
                algorithm=algo,
                test_size=test_size,
                random_state=random_state,
                cv_folds=cv_folds,
            )
        except Exception as e:
            results[algo] = {"algorithm": algo, "status": "failed", "error": str(e)}
    return results


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
