import pandas as pd
import numpy as np
from xgboost import XGBClassifier
import json

# LOAD MODEL AND METADATA
model = XGBClassifier()
model.load_model("supply_chain_xgboost.json")

with open("model_metadata.json", "r") as f:
    metadata = json.load(f)

threshold        = 0.30
features         = metadata["features"]
category_maps    = metadata["category_maps"]
most_common      = metadata["most_common"]
categorical_cols = metadata["categorical_cols"]

print("✅ Model loaded!")

# PREDICTION FUNCTION
def predict_order(order_dict):
    new_data = pd.DataFrame([order_dict])

    new_data['Order Date']      = pd.to_datetime(new_data['Order Date'], format='%d-%m-%Y', errors='coerce')
    new_data['Order_Month']     = new_data['Order Date'].dt.month
    new_data['Order_DayOfWeek'] = new_data['Order Date'].dt.dayofweek
    new_data['Is_Weekend']      = (new_data['Order Date'].dt.dayofweek >= 5).astype(int)

    X_new = new_data[features].copy()

    for col in categorical_cols:
        known    = category_maps[col]
        fallback = most_common[col]
        X_new[col] = X_new[col].astype(str)
        X_new[col] = X_new[col].apply(lambda v: v if v in known else fallback)
        X_new[col] = pd.Categorical(X_new[col], categories=known)

    probability = model.predict_proba(X_new)[:, 1][0]
    prediction  = int(probability >= threshold)

    print("\n" + "="*45)
    print("      SHIPMENT PREDICTION RESULT")
    print("="*45)
    print(f"  Late Probability : {probability*100:.2f}%")
    print(f"  Threshold        : {threshold*100:.2f}%")
    print("-"*45)
    if prediction == 1:
        print("  RESULT  -->  🚨 LATE SHIPMENT EXPECTED")
    else:
        print("  RESULT  -->  ✅ ON TIME SHIPMENT EXPECTED")
    print("="*45)

# AUTOMATICALLY FIND A REAL LATE ORDER
# ==========================================
print("\n--- Finding a real LATE order from your data ---")

df = pd.read_csv(r"D:\internship tinos\SupplyChainPrediction\OrderList.csv")
df['is_late'] = (df['Ship Late Day count'] > 0).astype(int)

# Get all actual late orders
late_orders = df[df['is_late'] == 1].head(5)

print("\nReal LATE orders in your data:")
print(late_orders[['Order Date', 'Carrier', 'Origin Port', 
                    'Destination Port', 'Service Level', 
                    'Plant Code', 'Customer', 
                    'Weight', 'Unit quantity', 'TPT']].to_string())

print("\n--- Predicting on real LATE orders ---")
for i, row in late_orders.iterrows():
    print(f"\nOrder index: {i}")
    predict_order({
        'Order Date'      : str(row['Order Date']),
        'Carrier'         : str(row['Carrier']),
        'Origin Port'     : str(row['Origin Port']),
        'Destination Port': str(row['Destination Port']),
        'Service Level'   : str(row['Service Level']),
        'Plant Code'      : str(row['Plant Code']),
        'Customer'        : str(row['Customer']),
        'TPT'             : int(row['TPT']),
        'Weight'          : float(row['Weight']),
        'Unit quantity'   : int(row['Unit quantity'])
    })

# ==========================================
# NOW ENTER YOUR OWN ORDER
# ==========================================
print("\n--- Enter Your Own Order ---")
order = {
    'Order Date'      : input("Order Date (DD-MM-YYYY)  : "),
    'Carrier'         : input("Carrier                  : "),
    'Origin Port'     : input("Origin Port              : "),
    'Destination Port': input("Destination Port         : "),
    'Service Level'   : input("Service Level            : "),
    'Plant Code'      : input("Plant Code               : "),
    'Customer'        : input("Customer                 : "),
    'TPT'             : int(input("TPT (days)               : ")),
    'Weight'          : float(input("Weight (kg)              : ")),
    'Unit quantity'   : int(input("Unit Quantity            : "))
}

predict_order(order)

