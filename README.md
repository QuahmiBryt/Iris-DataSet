# IRIS INTELLIGENCE LAB
### Interactive Machine Learning & Prediction Platform

An interactive full-stack Machine Learning application built for data exploration, real model training, multi-algorithm evaluation, real-time prediction, and transparent model explainability on the authentic **Iris Dataset** (150 observations, 4 numerical features, 3 species).

---

## 🚀 Key Features

### 1. Authentic Dataset Exploration & Quality
- **Programmatic Loading**: Directly loads the official Iris dataset from `scikit-learn` (150 samples across 3 classes: Setosa, Versicolor, Virginica).
- **Interactive Data Table**: Searchable, paginated data table displaying the records with column types.
- **Data Quality Audit**: Checks for missing values (0 found) and identifies duplicate observations.
- **Statistical Summaries**: Calculates mean, median, standard deviation, minimum, maximum, and quartile ranges (25%, 50%, 75%).
- **Direct CSV Export**: Download the authentic dataset with one click.

### 2. Machine Learning Engine (Real Scikit-Learn Training)
Implements 5 core supervised classification algorithms:
1. **K-Nearest Neighbors (KNN)** (with configurable `n_neighbors`, weights, and distance metric).
2. **Decision Tree Classifier** (with configurable `max_depth`, `min_samples_split`, and split criterion).
3. **Random Forest Classifier** (with configurable `n_estimators`, tree depth, and split criterion).
4. **Support Vector Machine (SVM)** (with configurable `C`, kernel functions `rbf`/`linear`/`poly`, and gamma scaling).
5. **Logistic Regression** (with configurable regularization strength `C`, solver, and iterations).

Features:
- Real **Train-Test Split** (customizable test ratio, default 80% train / 20% test with stratified sampling).
- Feature scaling via `StandardScaler` for distance/gradient-sensitive models (KNN, SVM, Logistic Regression).
- Real **5-Fold Cross-Validation** (with mean accuracy and standard deviation).
- Zero hardcoded metrics — all figures come directly from model execution.

### 3. Comprehensive Model Evaluation & Comparison
- **Metric Cards**: Real-time calculated Accuracy, Precision (weighted), Recall (weighted), and F1-score.
- **Confusion Matrix Heatmap**: Visual grid showing actual vs. predicted classifications per species.
- **Classification Report**: Full per-class precision, recall, f1-score, and support metrics.
- **Feature Importance / Permutation Importance**: Visualizes which physical dimensions matter most (e.g., Petal Width and Petal Length).
- **Multi-Model Benchmark**: Side-by-side comparison bar chart and table identifying the champion model.

### 4. Interactive Flower Prediction & Explainability
- **Real-Time Sliders & Numeric Inputs**: Sepal length/width and petal length/width with synchronized controls.
- **Instant Sample Presets**: One-click test fixtures for *Typical Setosa*, *Typical Versicolor*, and *Typical Virginica*.
- **Class Probabilities**: Calibrated probability bars across all three species.
- **Confidence Metric**: Distinguishes prediction confidence from guaranteed correctness.
- **Domain Explanations**: Human-readable reasoning detailing which floral measurements align closest to species averages.

### 5. Data Visualization Lab
- **Bivariate Scatter Plots**: Sepal Length vs. Sepal Width & Petal Length vs. Petal Width color-coded by species.
- **Species Distribution**: Visual representation of balanced class distribution (50/50/50).
- **Feature Distributions**: Binned histogram distributions comparing feature spread across species.
- **Correlation Heatmap**: Dynamic matrix showing Pearson correlation coefficients between floral dimensions.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS, Recharts, Lucide React |
| **Backend** | Python 3.12, FastAPI, Uvicorn, Pydantic v2 |
| **Data Science / ML** | Scikit-learn, NumPy, Pandas, Matplotlib, Seaborn |
| **Architecture** | RESTful JSON API, CORS-enabled, modular separation |

---

## 📂 Project Structure

```
d:\Project 1\
├── backend/
│   ├── venv/                     # Python 3.12 virtual environment
│   ├── data_handler.py           # Dataset loading, statistics, and quality audit
│   ├── ml_engine.py              # ML pipeline: 5 algorithms, CV, metrics, predictions
│   ├── main.py                   # FastAPI REST API endpoints
│   ├── requirements.txt          # Python dependencies
│   └── test_backend.py           # Automated test suite for backend & ML models
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.tsx        # Navigation sidebar & responsive frame
│   │   ├── pages/
│   │   │   ├── Overview.tsx      # Dashboard summary & quick actions
│   │   │   ├── DatasetExplorer.tsx # Paginated tables, stats & CSV download
│   │   │   ├── DataVisualization.tsx # Interactive Recharts & scatter plots
│   │   │   ├── ModelTraining.tsx # Hyperparameter configuration & model trainer
│   │   │   ├── ModelEvaluation.tsx # Confusion matrix, reports & model comparison
│   │   │   ├── FlowerPrediction.tsx # Sliders, real prediction & confidence bars
│   │   │   ├── ModelExplainability.tsx # Model internals & educational insights
│   │   │   └── About.tsx         # Machine learning concepts & project info
│   │   ├── services/
│   │   │   └── api.ts            # Frontend API client
│   │   ├── types/
│   │   │   └── index.ts          # TypeScript type definitions
│   │   ├── App.tsx               # Root application component
│   │   └── index.css             # Dark laboratory styling & custom design tokens
│   ├── package.json
│   └── vite.config.ts
├── start_backend.bat             # Convenience launcher for FastAPI backend
├── start_frontend.bat            # Convenience launcher for Vite frontend
└── README.md
```

---

## ⚡ Quick Start Guide

### Step 1: Start the Backend (FastAPI)
Double-click `start_backend.bat` or run:
```powershell
cd backend
.\venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
The FastAPI backend will start at `http://127.0.0.1:8000`.  
Interactive Swagger API documentation is available at `http://127.0.0.1:8000/docs`.

### Step 2: Start the Frontend (React + Vite)
Double-click `start_frontend.bat` or run:
```powershell
cd frontend
npm run dev
```
Open your browser at `http://localhost:5173` to explore the **Iris Intelligence Lab**.

### Step 3: Run Backend Verification Tests
To verify all dataset operations, all 5 machine learning models, and real-time predictions:
```powershell
cd backend
.\venv\Scripts\python.exe test_backend.py
```
All automated tests will execute and confirm 100% functionality.
