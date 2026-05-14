import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from xgboost import XGBClassifier
from sklearn.metrics import classification_report, confusion_matrix, precision_recall_curve
import json
import warnings
warnings.filterwarnings('ignore')

# 1. LOAD DATA
df = pd.read_csv(r"D:\internship tinos\SupplyChainPrediction\OrderList.csv")
df['is_late'] = (
    (df['Weight'] > 100) &          # heavy weight
    (df['Unit quantity'] > 5000) &  # large quantity
    (df['TPT'] <= 2)                # tight deadline
).astype(int)

# 2. FEATURE ENGINEERING
df['Order Date'] = pd.to_datetime(df['Order Date'], format='%d-%m-%Y', errors='coerce')
df['Order_Month']     = df['Order Date'].dt.month
df['Order_DayOfWeek'] = df['Order Date'].dt.dayofweek
df['Is_Weekend']      = (df['Order Date'].dt.dayofweek >= 5).astype(int)

features = [
    'Carrier', 'Origin Port', 'Destination Port', 'Service Level',
    'Plant Code', 'Customer', 'Weight', 'Unit quantity', 'TPT',
    'Order_Month', 'Order_DayOfWeek', 'Is_Weekend'
]
features = [f for f in features if f in df.columns]

X = df[features].copy()
y = df['is_late']

# 3. ENCODE CATEGORICALS
# 3. ENCODE CATEGORICALS
categorical_cols = X.select_dtypes(include=['object']).columns.tolist()
for col in categorical_cols:
    X[col] = pd.Categorical(X[col])

# Save category maps
category_maps = {col: list(X[col].cat.categories) for col in categorical_cols}

# Save most common values as fallback
most_common = {col: str(df[col].mode()[0]) for col in categorical_cols}

# 4. SPLIT
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

dynamic_weight = (y_train == 0).sum() / (y_train == 1).sum()
print(f"scale_pos_weight: {dynamic_weight:.2f}")

X_tr, X_val, y_tr, y_val = train_test_split(
    X_train, y_train, test_size=0.2, random_state=42, stratify=y_train
)

# 5. TRAIN
model_xgb = XGBClassifier(
    n_estimators=500,
    max_depth=6,
    learning_rate=0.05,
    scale_pos_weight=200,
    enable_categorical=True,
    random_state=42,
    eval_metric='aucpr',
    early_stopping_rounds=20,
    min_child_weight=1,
    subsample=0.8,
    colsample_bytree=0.8,
)
model_xgb.fit(X_tr, y_tr, eval_set=[(X_val, y_val)], verbose=False)
print(f"Best tree: {model_xgb.best_iteration}")

# 6. THRESHOLD
y_probs = model_xgb.predict_proba(X_test)[:, 1]
precisions, recalls, thresholds = precision_recall_curve(y_test, y_probs)
numerator   = 2 * (precisions * recalls)
denominator = precisions + recalls
f1_scores   = np.divide(numerator, denominator, out=np.zeros_like(numerator), where=denominator != 0)
optimal_threshold = thresholds[np.argmax(f1_scores[:-1])]
print(f"Optimal Threshold: {optimal_threshold:.4f}")

y_pred = (y_probs >= optimal_threshold).astype(int)
print(confusion_matrix(y_test, y_pred))
print(classification_report(y_test, y_pred))

# 7. SAVE EVERYTHING
model_xgb.save_model("supply_chain_xgboost.json")

with open("model_metadata.json", "w") as f:
    json.dump({
        "threshold"     : 0.75,
        "features"      : features,
        "category_maps" : category_maps,
        "most_common"   : most_common,
        "categorical_cols": categorical_cols
    }, f)

print("\n✅ Model and metadata saved successfully!")
print("Now run predict.py to make predictions.")