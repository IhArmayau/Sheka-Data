import os
import requests
import random
import logging
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from database import SessionLocal, User, Transaction
from dotenv import load_dotenv

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Configuration
AMIGO_TOKEN = os.getenv('VTU_API_TOKEN')
SME_TOKEN = os.getenv('SME_API_TOKEN')
AMIGO_BASE_URL = os.getenv('VTU_BASE_URL', 'https://amigo.ng/api')

def get_db():
    return SessionLocal()

# --- Dispatcher for Multi-API Support ---
def call_provider(provider, network_id, phone, plan_id, amount):
    """Routes the request to the correct provider based on availability."""
    try:
        if provider == 'sme':
            url = "https://smeapi.com.ng/api/data/"
            headers = {'Authorization': f'Token {SME_TOKEN}', 'Content-Type': 'application/json'}
            payload = {'network': int(network_id), 'phone': phone, 'data_plan': int(plan_id), 'ref': f"PUR_{random.randint(10000, 99999)}", 'ported_number': "false"}
            response = requests.post(url, json=payload, headers=headers, timeout=15)
        else:
            url = f"{AMIGO_BASE_URL.rstrip('/')}/data/"
            headers = {'X-API-Key': AMIGO_TOKEN, 'Content-Type': 'application/json', 'Idempotency-Key': f"data-{random.randint(100000, 999999)}"}
            payload = {'network': int(network_id), 'mobile_number': phone, 'plan': int(plan_id), 'Ported_number': True}
            response = requests.post(url, json=payload, headers=headers, timeout=15)

        logger.info(f"Provider {provider} response: {response.status_code} - {response.text}")
        return response
    except Exception as e:
        logger.error(f"Provider {provider} connection error: {str(e)}")
        return None

# --- Routes ---
@app.route("/", methods=["GET"])
def home():
    return "The SaaS API is alive and running!"

@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "online", "timestamp": datetime.now().isoformat()})

# --- Exam Pin Route ---
@app.route("/api/exam", methods=["POST"])
def purchase_exam_pin():
    data = request.get_json()
    uid = str(data.get('user_id', '')).strip()
    amount = float(data.get('amount', 0))
    submitted_pin = str(data.get('pin', '')).strip()
    
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == uid).first()
        if not user or not user.verify_pin(submitted_pin): 
            return jsonify({"error": "Invalid user or PIN"}), 401

        history = db.query(Transaction).filter(Transaction.user_id == user.id).all()
        if sum(t.amount if t.txn_type == "Credit" else -t.amount for t in history) < amount:
            return jsonify({"error": "Insufficient funds"}), 400

        url = "https://smeapi.com.ng/api/exam/"
        headers = {'Authorization': f'Token {SME_TOKEN}', 'Content-Type': 'application/json'}
        payload = {**data, 'ref': f"EXM_{random.randint(10000, 99999)}"}
        
        response = requests.post(url, json=payload, headers=headers, timeout=15)
        
        if response.status_code == 200:
            new_txn = Transaction(reference=payload['ref'], amount=amount, txn_type="Debit", status="Success", user_id=user.id)
            db.add(new_txn); db.commit()
            return jsonify({"status": "success", "message": "Exam Pin purchased successfully"})
        return jsonify({"error": "Provider error", "details": response.text}), 400
    finally:
        db.close()

# --- Existing Routes ---
@app.route("/api/electricity/verify", methods=["POST"])
def verify_electricity():
    data = request.get_json()
    url = "https://smeapi.com.ng/api/electricity/verify/"
    headers = {'Authorization': f'Token {SME_TOKEN}', 'Content-Type': 'application/json'}
    response = requests.post(url, json=data, headers=headers, timeout=15)
    return jsonify(response.json()), response.status_code

@app.route("/api/electricity", methods=["POST"])
def purchase_electricity():
    data = request.get_json()
    uid = str(data.get('user_id', '')).strip()
    amount = float(data.get('amount', 0))
    submitted_pin = str(data.get('pin', '')).strip()
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == uid).first()
        if not user or not user.verify_pin(submitted_pin): return jsonify({"error": "Invalid user or PIN"}), 401
        history = db.query(Transaction).filter(Transaction.user_id == user.id).all()
        if sum(t.amount if t.txn_type == "Credit" else -t.amount for t in history) < amount:
            return jsonify({"error": "Insufficient funds"}), 400
        url = "https://smeapi.com.ng/api/electricity/"
        headers = {'Authorization': f'Token {SME_TOKEN}', 'Content-Type': 'application/json'}
        payload = {**data, 'ref': f"ELE_{random.randint(10000, 99999)}"}
        response = requests.post(url, json=payload, headers=headers, timeout=15)
        if response.status_code == 200:
            new_txn = Transaction(reference=payload['ref'], amount=amount, txn_type="Debit", status="Success", user_id=user.id)
            db.add(new_txn); db.commit()
            return jsonify({"status": "success", "message": "Electricity purchase successful"})
        return jsonify({"error": "Provider error", "details": response.text}), 400
    finally:
        db.close()

@app.route("/api/cable/verify", methods=["POST"])
def verify_cable():
    data = request.get_json()
    url = "https://smeapi.com.ng/api/cabletv/verify/"
    headers = {'Authorization': f'Token {SME_TOKEN}', 'Content-Type': 'application/json'}
    response = requests.post(url, json=data, headers=headers, timeout=15)
    return jsonify(response.json()), response.status_code

@app.route("/api/cable", methods=["POST"])
def purchase_cable():
    data = request.get_json()
    uid = str(data.get('user_id', '')).strip()
    amount = float(data.get('amount', 0))
    submitted_pin = str(data.get('pin', '')).strip()
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == uid).first()
        if not user or not user.verify_pin(submitted_pin): return jsonify({"error": "Invalid user or PIN"}), 401
        history = db.query(Transaction).filter(Transaction.user_id == user.id).all()
        if sum(t.amount if t.txn_type == "Credit" else -t.amount for t in history) < amount:
            return jsonify({"error": "Insufficient funds"}), 400
        url = "https://smeapi.com.ng/api/cabletv/"
        headers = {'Authorization': f'Token {SME_TOKEN}', 'Content-Type': 'application/json'}
        payload = {**data, 'ref': f"CBL_{random.randint(10000, 99999)}"}
        response = requests.post(url, json=payload, headers=headers, timeout=15)
        if response.status_code == 200:
            new_txn = Transaction(reference=payload['ref'], amount=amount, txn_type="Debit", status="Success", user_id=user.id)
            db.add(new_txn); db.commit()
            return jsonify({"status": "success", "message": "Cable subscription successful"})
        return jsonify({"error": "Provider error", "details": response.text}), 400
    finally:
        db.close()

@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()
    phone = str(data.get('phone', '')).strip()
    pin = str(data.get('password', data.get('pin', ''))).strip()
    if not phone or not pin: return jsonify({"error": "Missing phone or PIN"}), 400
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == phone).first()
        if not user:
            user = User(user_id=phone); user.set_pin(pin); db.add(user); db.commit()
            return jsonify({"status": "success", "message": "Account created", "user_id": user.user_id})
        if user.verify_pin(pin): return jsonify({"status": "success", "access_token": "mock_token_123", "user_id": user.user_id})
        return jsonify({"error": "Invalid PIN"}), 401
    finally:
        db.close()

@app.route("/api/fund-wallet", methods=["POST"])
def fund_wallet():
    data = request.get_json()
    uid = str(data.get('user_id', '')).strip()
    amount = data.get('amount')
    if not uid or amount is None or float(amount) <= 0: return jsonify({"error": "Invalid request"}), 400
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == uid).first()
        if not user: return jsonify({"error": "User not found"}), 404
        new_txn = Transaction(reference=f"TXN_{random.randint(10000, 99999)}", amount=float(amount), txn_type="Credit", status="Success", user_id=user.id)
        db.add(new_txn); db.commit()
        return jsonify({"status": "success", "data": {"reference": new_txn.reference, "amount": new_txn.amount}})
    finally:
        db.close()

@app.route("/api/purchase", methods=["POST"])
def purchase():
    data = request.get_json()
    uid = str(data.get('user_id', '')).strip()
    phone = str(data.get('phone', data.get('mobile_number', ''))).strip()
    amount = float(data.get('amount', 0))
    submitted_pin = str(data.get('pin', '')).strip()
    provider = data.get('provider', 'sme')
    network_id = data.get('network')
    plan_id = data.get('plan_code', data.get('plan'))
    if network_id is None or plan_id is None: return jsonify({"error": "Missing network or plan details"}), 400
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == uid).first()
        if not user or not user.verify_pin(submitted_pin): return jsonify({"error": "Invalid user or PIN"}), 401
        history = db.query(Transaction).filter(Transaction.user_id == user.id).all()
        if sum(t.amount if t.txn_type == "Credit" else -t.amount for t in history) < amount:
            return jsonify({"error": "Insufficient funds"}), 400
        response = call_provider(provider, network_id, phone, plan_id, amount)
        if response is not None and response.status_code == 200:
            new_txn = Transaction(reference=f"PUR_{random.randint(10000, 99999)}", amount=amount, txn_type="Debit", status="Success", user_id=user.id)
            db.add(new_txn); db.commit()
            return jsonify({"status": "success", "message": "Purchase successful"})
        return jsonify({"error": "Provider error", "details": response.text if response is not None else "Failed"}), 400
    finally:
        db.close()

@app.route("/api/airtime", methods=["POST"])
def purchase_airtime():
    data = request.get_json()
    uid = str(data.get('user_id', '')).strip()
    phone = str(data.get('phone', '')).strip()
    amount = float(data.get('amount', 0))
    submitted_pin = str(data.get('pin', '')).strip()
    network_id = data.get('network')
    if not phone or amount <= 0 or not network_id: return jsonify({"error": "Missing details"}), 400
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == uid).first()
        if not user or not user.verify_pin(submitted_pin): return jsonify({"error": "Invalid user or PIN"}), 401
        history = db.query(Transaction).filter(Transaction.user_id == user.id).all()
        if sum(t.amount if t.txn_type == "Credit" else -t.amount for t in history) < amount:
            return jsonify({"error": "Insufficient funds"}), 400
        url = "https://smeapi.com.ng/api/airtime/"
        headers = {'Authorization': f'Token {SME_TOKEN}', 'Content-Type': 'application/json'}
        payload = {'network': int(network_id), 'phone': phone, 'amount': amount, 'ref': f"AIR_{random.randint(10000, 99999)}"}
        response = requests.post(url, json=payload, headers=headers, timeout=15)
        if response.status_code == 200:
            new_txn = Transaction(reference=payload['ref'], amount=amount, txn_type="Debit", status="Success", user_id=user.id)
            db.add(new_txn); db.commit()
            return jsonify({"status": "success", "message": "Airtime purchase successful"})
        return jsonify({"error": "Provider error", "details": response.text}), 400
    finally:
        db.close()

@app.route("/api/transactions/<user_id>", methods=["GET"])
def get_transactions(user_id):
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == user_id.strip()).first()
        if not user: return jsonify({"error": "User not found"}), 404
        history = db.query(Transaction).filter(Transaction.user_id == user.id).all()
        return jsonify({"transactions": [{"reference": t.reference, "amount": t.amount, "type": t.txn_type, "date": t.date.strftime("%b %d, %H:%M")} for t in history[::-1]]})
    finally:
        db.close()

@app.route("/api/balance/<user_id>", methods=["GET"])
def get_balance(user_id):
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == user_id.strip()).first()
        if not user: return jsonify({"error": "User not found"}), 404
        history = db.query(Transaction).filter(Transaction.user_id == user.id).all()
        balance = sum(t.amount if t.txn_type == "Credit" else -t.amount for t in history)
        return jsonify({"balance": balance})
    finally:
        db.close()

@app.route("/api/set-pin", methods=["POST"])
def set_pin():
    data = request.get_json()
    uid = str(data.get('user_id', '')).strip()
    pin = str(data.get('pin', '')).strip()
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == uid).first()
        if not user: return jsonify({"error": "User not found"}), 404
        user.set_pin(pin); db.commit()
        return jsonify({"status": "success", "message": "PIN updated"})
    finally:
        db.close()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    app.run(host="0.0.0.0", port=port, debug=False)
