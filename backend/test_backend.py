import sys
sys.path.insert(0, '.')
from data_handler import DataHandler
from ml_engine import MLEngine

print("=== 1. Testing DataHandler ===")
dh = DataHandler()
X, y = dh.get_features_and_target()
print(f"Dataset shape: X={X.shape}, y={y.shape}")
assert X.shape == (150, 4)
assert y.shape == (150,)

info = dh.get_dataset_info()
print(f"Species: {info['target_names']}")
print(f"Species counts: {info['species_counts']}")
assert info['n_rows'] == 150
assert info['n_features'] == 4
assert len(info['target_names']) == 3

quality = dh.get_quality_report()
print(f"Data quality: missing={quality['total_missing']}, duplicates={quality['duplicate_rows']}")
assert quality['total_missing'] == 0

stats = dh.get_statistics()
print(f"Statistics calculated for features: {list(stats.keys())}")
assert len(stats) == 4

print("\n=== 2. Testing MLEngine & All 5 Models ===")
engine = MLEngine(X, y, dh.feature_labels, dh.target_names)
algorithms = ['knn', 'decision_tree', 'random_forest', 'svm', 'logistic_regression']

for algo in algorithms:
    result = engine.train(algo, test_size=0.2, random_state=42, cv_folds=5)
    print(f"[{algo.upper()}] Accuracy: {result['accuracy']:.4f} | F1: {result['f1']:.4f} | CV Mean: {result['cross_val_mean']:.4f} | Time: {result['training_time']:.4f}s")
    assert result['accuracy'] > 0.85
    assert len(result['confusion_matrix']) == 3
    assert 'precision' in result
    assert 'recall' in result

print("\n=== 3. Testing Flower Prediction ===")
test_samples = [
    ([5.0, 3.4, 1.5, 0.2], "setosa"),
    ([5.9, 2.8, 4.3, 1.3], "versicolor"),
    ([6.6, 3.0, 5.5, 2.0], "virginica")
]

for measurements, expected in test_samples:
    pred = engine.predict('random_forest', measurements)
    print(f"Input {measurements} -> Predicted: {pred['predicted_species']} (expected: {expected}) | Confidence: {pred['confidence']*100:.1f}%")
    print(f"Explanation:\n{pred['explanation']}\n")
    assert pred['predicted_species'] == expected

print("=== 4. Testing Model Comparison ===")
comp = engine.compare_models()
print(f"Best model: {comp['best_model_label']} with accuracy {comp['best_accuracy']:.4f}")
assert len(comp['models']) == 5

print("\n>>> ALL TESTS PASSED SUCCESSFULLY! <<<")
