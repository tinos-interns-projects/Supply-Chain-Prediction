from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
from xgboost import XGBClassifier
import pandas as pd
import json
import os
 
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
 
model = XGBClassifier()
model.load_model(os.path.join(BASE_DIR, "supply_chain_xgboost.json"))
 
with open(os.path.join(BASE_DIR, "model_metadata.json"), "r") as f:
    metadata = json.load(f)
 
threshold        = 0.75
features         = metadata["features"]
category_maps    = metadata["category_maps"]
most_common      = metadata["most_common"]
categorical_cols = metadata["categorical_cols"]
 
 
# ─── Prediction ───────────────────────────────────────────────────────────────
 
def predict_order(order_dict):
    data = pd.DataFrame([order_dict])
    data['Order Date']      = pd.to_datetime(data['Order Date'], format='%d-%m-%Y', errors='coerce')
    data['Order_Month']     = data['Order Date'].dt.month
    data['Order_DayOfWeek'] = data['Order Date'].dt.dayofweek
    data['Is_Weekend']      = (data['Order Date'].dt.dayofweek >= 5).astype(int)
 
    X = data[features].copy()
    for col in categorical_cols:
        X[col] = X[col].astype(str)
        X[col] = X[col].apply(lambda v: v if v in category_maps[col] else None)
        X[col] = pd.Categorical(X[col], categories=category_maps[col])
 
    prob = model.predict_proba(X)[:, 1][0]
    pred = int(prob >= threshold)
    return prob, pred
 
 
@api_view(['POST'])
def predict(request):
    try:
        order = request.data
        prob, pred = predict_order(order)
        return Response({
            "probability" : round(float(prob) * 100, 2),
            "prediction"  : pred,
            "result"      : "LATE" if pred == 1 else "ON TIME"
        })
    except Exception as e:
        return Response({"error": str(e)}, status=400)
 
 
# ─── Auth: Register ───────────────────────────────────────────────────────────
 
@csrf_exempt
def register(request):
    if request.method == 'POST':
        try:
            data     = json.loads(request.body)
            username = data.get('username', '').strip()
            password = data.get('password', '')
            name     = data.get('name', '').strip()
 
            if not username or not password:
                return JsonResponse({'error': 'Username and password are required.'}, status=400)
 
            if User.objects.filter(username=username).exists():
                return JsonResponse({'error': 'Username already taken.'}, status=400)
 
            User.objects.create_user(username=username, password=password, first_name=name)
            return JsonResponse({'message': 'Account created successfully.'})
 
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
 
    return JsonResponse({'error': 'Method not allowed.'}, status=405)
 
 
# ─── Auth: Login ──────────────────────────────────────────────────────────────
 
@csrf_exempt
def login_view(request):
    if request.method == 'POST':
        try:
            data     = json.loads(request.body)
            username = data.get('username', '').strip()
            password = data.get('password', '')
 
            if not username or not password:
                return JsonResponse({'error': 'Username and password are required.'}, status=400)
 
            user = authenticate(username=username, password=password)
            if user:
                return JsonResponse({
                    'message' : 'Login successful.',
                    'name'    : user.first_name or user.username,
                    'username': user.username,
                })
            return JsonResponse({'error': 'Invalid username or password.'}, status=401)
 
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
 
    return JsonResponse({'error': 'Method not allowed.'}, status=405)
 
 
# ─── Auth: Change Password ────────────────────────────────────────────────────
 
@csrf_exempt
def change_password(request):
    if request.method == 'POST':
        try:
            data         = json.loads(request.body)
            username     = data.get('username', '').strip()
            new_password = data.get('new_password', '')
 
            if not username or not new_password:
                return JsonResponse({'error': 'Username and new password are required.'}, status=400)
 
            if len(new_password) < 6:
                return JsonResponse({'error': 'Password must be at least 6 characters.'}, status=400)
 
            user = User.objects.get(username=username)
            user.set_password(new_password)
            user.save()
            return JsonResponse({'message': 'Password updated successfully.'})
 
        except User.DoesNotExist:
            return JsonResponse({'error': 'User not found.'}, status=404)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
 
    return JsonResponse({'error': 'Method not allowed.'}, status=405)
 


