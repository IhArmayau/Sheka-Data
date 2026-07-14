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

# Configuration for Production
VTU_API_TOKEN = os.getenv('VTU_API_TOKEN')
VTU_BASE_URL = os.getenv('VTU_BASE_URL', 'https://amigo.ng/api')

# --- Helper ---
def get_db():
    return SessionLocal()

# --- Routes ---
@app.route("/", methods=["GET"])
def home():
    return "The SaaS API is alive and running!"

@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "online", "timestamp": datetime.now().isoformat()})

# --- Webhook Route ---
@app.route("/api/webhooks/amigo", methods=["POST"])
def amigo_webhook():
    """Endpoint for Amigo to push real-time transaction status updates."""
    event_data = request.get_json()
    # Log the incoming event for debugging in Render
    logger.info(f"Received webhook from Amigo: {event_data}")
    
    # Returning 200 OK is required to acknowledge receipt
    return jsonify({"status": "success"}), 200

@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()
    phone = str(data.get('phone', '')).strip()
    pin = str(data.get('password', data.get('pin', ''))).strip()

    if not phone or not pin:
        return jsonify({"error": "Missing phone or PIN"}), 400

    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == phone).first()
        if not user:
            user = User(user_id=phone)
            user.set_pin(pin)
            db.add(user)
            db.commit()
            return jsonify({"status": "success", "message": "Account created", "user_id": user.user_id})

        if user.verify_pin(pin):
            return jsonify({"status": "success", "access_token": "mock_token_123", "user_id": user.user_id})
        return jsonify({"error": "Invalid PIN"}), 401
    finally:
        db.close()

@app.route("/api/fund-wallet", methods=["POST"])
def fund_wallet():
    data = request.get_json()
    uid = str(data.get('user_id', '')).strip()
    amount = data.get('amount')
    if not uid or amount is None or float(amount) <= 0:
        return jsonify({"error": "Invalid request"}), 400

    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == uid).first()
        if not user: return jsonify({"error": "User not found"}), 404

        new_txn = Transaction(reference=f"TXN_{random.randint(10000, 99999)}", amount=float(amount), txn_type="Credit", status="Success", user_id=user.id)
        db.add(new_txn)
        db.commit()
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

    network_id = data.get('network')
    plan_id = data.get('plan_code', data.get('plan'))

    if network_id is None or plan_id is None:
        return jsonify({"error": "Missing network or plan details"}), 400

    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == uid).first()
        if not user: return jsonify({"error": "User not found"}), 404

        if not user.verify_pin(submitted_pin):
            return jsonify({"error": "Invalid PIN"}), 401

        history = db.query(Transaction).filter(Transaction.user_id == user.id).all()
        balance = sum(t.amount if t.txn_type == "Credit" else -t.amount for t in history)
        if balance < amount: return jsonify({"error": "Insufficient funds"}), 400

        headers = {
            'X-API-Key': VTU_API_TOKEN,
            'Content-Type': 'application/json',
            'Idempotency-Key': f"data-{random.randint(100000, 999999)}"
        }

        payload = {
            'network': int(network_id),
            'mobile_number': phone,
            'plan': int(plan_id),
            'Ported_number': True
        }

        target_url = f"{VTU_BASE_URL.rstrip('/')}/data/"
        logger.info(f"Sending purchase request to: {target_url} with payload: {payload}")

        response = requests.post(target_url, json=payload, headers=headers, timeout=15)

        if response.status_code == 200:
            new_txn = Transaction(reference=f"PUR_{random.randint(10000, 99999)}", amount=amount, txn_type="Debit", status="Success", user_id=user.id)
            db.add(new_txn)
            db.commit()
            return jsonify({"status": "success", "message": "Purchase successful"})
        else:
            logger.error(f"Provider rejected request: {response.status_code} - {response.text}")
            error_data = {"raw_response": response.text}
            try:
                error_data = response.json()
            except:
                pass
            return jsonify({"error": "Provider error", "status_code": response.status_code, "details": error_data}), 400

    except Exception as e:
        logger.exception("Server error during purchase")
        return jsonify({"error": f"Server error: {str(e)}"}), 500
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
        user.set_pin(pin)
        db.commit()
        return jsonify({"status": "success", "message": "PIN updated"})
    finally:
        db.close()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    app.run(host="0.0.0.0", port=port, debug=False)
