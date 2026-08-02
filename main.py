import os
import requests
import random
import logging
import base64
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from database import SessionLocal, User, Transaction, engine, Base
from dotenv import load_dotenv

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Ensure database tables and columns exist on startup (Production safe for PostgreSQL & SQLite)
with app.app_context():
    Base.metadata.create_all(bind=engine)
    import sqlalchemy as sa
    with engine.connect() as conn:
        for col in ["monnify_account_number", "monnify_bank_name", "monnify_account_name"]:
            try:
                if engine.dialect.name == 'postgresql':
                    conn.execute(sa.text(f"ALTER TABLE users ADD COLUMN IF NOT EXISTS {col} VARCHAR"))
                else:
                    conn.execute(sa.text(f"ALTER TABLE users ADD COLUMN {col} VARCHAR"))
                conn.commit()
            except Exception:
                conn.rollback()
                pass

# Configuration
AMIGO_TOKEN = os.getenv('VTU_API_TOKEN')
SME_TOKEN = os.getenv('SME_API_TOKEN')
AMIGO_BASE_URL = os.getenv('VTU_BASE_URL', 'https://amigo.ng/api')

# Termii Configuration
TERMII_API_KEY = os.getenv('TERMII_API_KEY')
TERMII_BASE_URL = os.getenv('TERMII_BASE_URL', 'https://api.ng.termii.com/api')
TERMII_SENDER_ID = os.getenv('TERMII_SENDER_ID', 'N-Alert')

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

# --- Termii Helper Functions ---
def send_termii_otp(phone_number):
    """Triggers an OTP verification token via Termii."""
    if not TERMII_API_KEY:
        logger.error("TERMII_API_KEY is not configured in environment variables.")
        return None
    url = f"{TERMII_BASE_URL.rstrip('/')}/sms/otp/send"
    payload = {
        "api_key": TERMII_API_KEY,
        "message_type": "NUMERIC",
        "to": phone_number,
        "from": TERMII_SENDER_ID,
        "channel": "generic",
        "pin_attempts": 3,
        "pin_time_to_live": 10,
        "pin_length": 6,
        "pin_placeholder": "< 123456 >",
        "message_text": f"Your verification code is < 123456 >",
    }
    headers = {'Content-Type': 'application/json'}
    try:
        response = requests.post(url, json=payload, headers=headers, timeout=15)
        logger.info(f"Termii OTP response: {response.status_code} - {response.text}")
        return response.json()
    except Exception as e:
        logger.error(f"Termii connection error: {str(e)}")
        return None

def verify_termii_otp_code(pin_id, pin_code):
    """Verifies the OTP token code entered by the user via Termii."""
    if not TERMII_API_KEY:
        return None
    url = f"{TERMII_BASE_URL.rstrip('/')}/sms/otp/verify"
    payload = {
        "api_key": TERMII_API_KEY,
        "pin_id": pin_id,
        "pin": pin_code
    }
    headers = {'Content-Type': 'application/json'}
    try:
        response = requests.post(url, json=payload, headers=headers, timeout=15)
        return response.json()
    except Exception as e:
        logger.error(f"Termii verify error: {str(e)}")
        return None

# --- Helper for Monnify Access Token ---
def get_monnify_access_token():
    """Generates an access token from Monnify API."""
    api_key = os.getenv('MONNIFY_API_KEY')
    secret_key = os.getenv('MONNIFY_SECRET_KEY')
    base_url = os.getenv('MONNIFY_BASE_URL', 'https://sandbox.monnify.com')
    
    auth_str = f"{api_key}:{secret_key}"
    encoded_auth = base64.b64encode(auth_str.encode()).decode()

    url = f"{base_url.rstrip('/')}/api/v1/auth/login"
    headers = {'Authorization': f'Basic {encoded_auth}', 'Content-Type': 'application/json'}
    try:
        res = requests.post(url, headers=headers, timeout=10)
        if res.status_code == 200:
            return res.json().get('response', {}).get('accessToken')
    except Exception as e:
        logger.error(f"Monnify Auth Error: {str(e)}")
    return None

# --- Routes ---
@app.route("/", methods=["GET"])
def home():
    return "The SaaS API is alive and running!"

@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "online", "timestamp": datetime.now().isoformat()})

# --- User Profile Route ---
@app.route("/api/user/profile", methods=["GET"])
def get_user_profile():
    user_id = request.args.get('user_id', '').strip()
    if not user_id:
        return jsonify({"error": "User ID is required"}), 400
        
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == user_id).first()
        if not user:
            return jsonify({"error": "User not found"}), 404
            
        return jsonify({
            "status": "success",
            "name": getattr(user, 'name', 'Habibu') or 'Habibu',
            "phone": user.user_id
        }), 200
    except Exception as e:
        logger.error(f"Error fetching user profile: {str(e)}")
        return jsonify({"error": str(e)}), 500
    finally:
        db.close()

# --- Dynamic Plans Route ---
@app.route("/api/plans", methods=["GET"])
def get_dynamic_plans():
    """Fetches live data plans from SMEAPI endpoint, applies profit markup, and returns them to the app."""
    url = "https://smeapi.com.ng/api/dataplans/"
    headers = {'Authorization': f'Token {SME_TOKEN}', 'Content-Type': 'application/json'}
    try:
        response = requests.get(url, headers=headers, timeout=10)
        if response.status_code == 200:
            provider_data = response.json()
            plans = provider_data.get('plans', provider_data) if isinstance(provider_data, dict) else provider_data
            formatted_plans = []
            for p in plans:
                base_price = float(p.get('price', p.get('amount', 0)))
                # 15% markup rounded to nearest 10
                final_price = int(round((base_price * 1.15) / 10) * 10)
                formatted_plans.append({
                    "id": str(p.get('id', p.get('plan_id'))),
                    "network": str(p.get('network', '')),
                    "cap": p.get('name', p.get('plan_name', 'Data Plan')),
                    "amount": f"₦{final_price:,}",
                    "raw_amount": final_price
                })
            return jsonify({"status": "success", "plans": formatted_plans})
        return jsonify({"error": "Failed to fetch plans from provider", "details": response.text}), 400
    except Exception as e:
        logger.error(f"Error fetching plans: {str(e)}")
        return jsonify({"error": str(e)}), 500

# --- Forgot Password Route (Updated with Termii OTP) ---
@app.route("/api/forgot-password", methods=["POST"])
def forgot_password():
    data = request.get_json() or {}
    phone = str(data.get('phone', '')).strip()
    if not phone:
        return jsonify({'error': 'Phone number is required'}), 400
    
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == phone).first()
        if not user:
            # Prevent user harvesting by returning success message even if non-existent
            return jsonify({
                'success': True,
                'message': 'If an account exists with this phone number, an OTP has been sent.'
            }), 200
        
        # Trigger Termii OTP
        termii_res = send_termii_otp(phone)
        if termii_res and termii_res.get('pinId'):
            return jsonify({
                'success': True,
                'pin_id': termii_res.get('pinId'),
                'message': 'OTP sent successfully via SMS.'
            }), 200
        return jsonify({'error': 'Failed to send OTP via SMS provider'}), 500
    finally:
        db.close()

# --- Verify Reset OTP Route ---
@app.route("/api/verify-reset-otp", methods=["POST"])
def verify_reset_otp():
    data = request.get_json() or {}
    pin_id = str(data.get('pin_id', '')).strip()
    pin_code = str(data.get('pin', '')).strip()
    phone = str(data.get('phone', '')).strip()
    new_pin = str(data.get('new_pin', '')).strip()

    if not pin_id or not pin_code or not phone or not new_pin:
        return jsonify({'error': 'Missing required fields'}), 400

    # Verify code with Termii
    verification = verify_termii_otp_code(pin_id, pin_code)
    if verification and verification.get('verified') == True:
        db = get_db()
        try:
            user = db.query(User).filter(User.user_id == phone).first()
            if not user:
                return jsonify({'error': 'User not found'}), 404
            
            user.set_pin(new_pin)
            db.commit()
            return jsonify({'status': 'success', 'message': 'Password/PIN reset successfully'}), 200
        finally:
            db.close()
    return jsonify({'error': 'Invalid or expired OTP code'}), 400

# --- Notifications Routes ---
@app.route("/api/notifications", methods=["GET"])
def get_notifications():
    user_id = request.args.get('user_id', '').strip()
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == user_id).first()
        if not user:
            return jsonify({"notifications": []}), 200

        mock_notifications = [
            {
                'id': '1',
                'title': 'Wallet Funded Successfully',
                'message': 'Your wallet has been credited securely via Monnify / manual transfer.',
                'time': 'Today, 10:42 AM',
                'read': False,
                'type': 'success',
            },
            {
                'id': '2',
                'title': 'Data Purchase Successful',
                'message': 'You successfully purchased your network data plan.',
                'time': 'Yesterday, 4:15 PM',
                'read': True,
                'type': 'success',
            },
            {
                'id': '3',
                'title': 'Special Promo: Cheap Data!',
                'message': 'Enjoy discounted data bundles starting this weekend.',
                'time': '2 days ago',
                'read': True,
                'type': 'promo',
            }
        ]
        return jsonify({"notifications": mock_notifications}), 200
    except Exception as e:
        logger.error(f"Error fetching notifications: {str(e)}")
        return jsonify({"error": str(e)}), 500
    finally:
        db.close()

@app.route("/api/notifications/mark-read", methods=["POST"])
def mark_notifications_read():
    data = request.get_json() or {}
    user_id = str(data.get('user_id', '')).strip()
    return jsonify({"status": "success", "message": "All notifications marked as read"}), 200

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

        history = db.query(Transaction).filter(Transaction.user_id == user.user_id).all()
        if sum(t.amount if t.txn_type == "Credit" else -t.amount for t in history) < amount:
            return jsonify({"error": "Insufficient funds"}), 400

        url = "https://smeapi.com.ng/api/exam/"
        headers = {'Authorization': f'Token {SME_TOKEN}', 'Content-Type': 'application/json'}
        payload = {**data, 'ref': f"EXM_{random.randint(10000, 99999)}"}
        response = requests.post(url, json=payload, headers=headers, timeout=15)

        if response.status_code == 200:
            new_txn = Transaction(reference=payload['ref'], amount=amount, txn_type="Debit", status="Success", user_id=user.user_id)
            db.add(new_txn)
            db.commit()
            return jsonify({"status": "success", "message": "Exam Pin purchased successfully"})

        return jsonify({"error": "Provider error", "details": response.text}), 400
    finally:
        db.close()

# --- Referrals Route ---
@app.route("/api/referrals/<user_id>", methods=["GET"])
def get_referral_stats(user_id):
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == user_id.strip()).first()
        if not user:
            return jsonify({"error": "User not found"}), 404

        referral_code = f"USER{user.id}247"
        referred_users_list = []
        return jsonify({
            "status": "success",
            "referral_code": referral_code,
            "total_referrals": len(referred_users_list),
            "total_earned": "₦0.00",
            "pending_bonus": "₦0.00",
            "referred_users": referred_users_list
        }), 200
    except Exception as e:
        logger.error(f"Error fetching referral stats: {str(e)}")
        return jsonify({"error": str(e)}), 500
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
        if not user or not user.verify_pin(submitted_pin):
            return jsonify({"error": "Invalid user or PIN"}), 401
        
        history = db.query(Transaction).filter(Transaction.user_id == user.user_id).all()
        if sum(t.amount if t.txn_type == "Credit" else -t.amount for t in history) < amount:
            return jsonify({"error": "Insufficient funds"}), 400

        url = "https://smeapi.com.ng/api/electricity/"
        headers = {'Authorization': f'Token {SME_TOKEN}', 'Content-Type': 'application/json'}
        payload = {**data, 'ref': f"ELE_{random.randint(10000, 99999)}"}
        response = requests.post(url, json=payload, headers=headers, timeout=15)
        
        if response.status_code == 200:
            new_txn = Transaction(reference=payload['ref'], amount=amount, txn_type="Debit", status="Success", user_id=user.user_id)
            db.add(new_txn)
            db.commit()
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
        if not user or not user.verify_pin(submitted_pin):
            return jsonify({"error": "Invalid user or PIN"}), 401
        
        history = db.query(Transaction).filter(Transaction.user_id == user.user_id).all()
        if sum(t.amount if t.txn_type == "Credit" else -t.amount for t in history) < amount:
            return jsonify({"error": "Insufficient funds"}), 400

        url = "https://smeapi.com.ng/api/cabletv/"
        headers = {'Authorization': f'Token {SME_TOKEN}', 'Content-Type': 'application/json'}
        payload = {**data, 'ref': f"CBL_{random.randint(10000, 99999)}"}
        response = requests.post(url, json=payload, headers=headers, timeout=15)
        
        if response.status_code == 200:
            new_txn = Transaction(reference=payload['ref'], amount=amount, txn_type="Debit", status="Success", user_id=user.user_id)
            db.add(new_txn)
            db.commit()
            return jsonify({"status": "success", "message": "Cable subscription successful"})
        
        return jsonify({"error": "Provider error", "details": response.text}), 400
    finally:
        db.close()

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
            return jsonify({"error": "Account not found. Please sign up first."}), 404
        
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
        if not user:
            return jsonify({"error": "User not found"}), 404
        
        new_txn = Transaction(reference=f"TXN_{random.randint(10000, 99999)}", amount=float(amount), txn_type="Credit", status="Success", user_id=user.user_id)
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
    provider = data.get('provider', 'sme')
    network_id = data.get('network')
    plan_id = data.get('plan_code', data.get('plan'))
    
    if network_id is None or plan_id is None:
        return jsonify({"error": "Missing network or plan details"}), 400
    
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == uid).first()
        if not user or not user.verify_pin(submitted_pin):
            return jsonify({"error": "Invalid user or PIN"}), 401
        
        history = db.query(Transaction).filter(Transaction.user_id == user.user_id).all()
        if sum(t.amount if t.txn_type == "Credit" else -t.amount for t in history) < amount:
            return jsonify({"error": "Insufficient funds"}), 400
        
        response = call_provider(provider, network_id, phone, plan_id, amount)
        if response is not None and response.status_code == 200:
            new_txn = Transaction(reference=f"PUR_{random.randint(10000, 99999)}", amount=amount, txn_type="Debit", status="Success", user_id=user.user_id)
            db.add(new_txn)
            db.commit()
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
    
    if not phone or amount <= 0 or not network_id:
        return jsonify({"error": "Missing details"}), 400
    
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == uid).first()
        if not user or not user.verify_pin(submitted_pin):
            return jsonify({"error": "Invalid user or PIN"}), 401
        
        history = db.query(Transaction).filter(Transaction.user_id == user.user_id).all()
        if sum(t.amount if t.txn_type == "Credit" else -t.amount for t in history) < amount:
            return jsonify({"error": "Insufficient funds"}), 400
        
        url = "https://smeapi.com.ng/api/airtime/"
        headers = {'Authorization': f'Token {SME_TOKEN}', 'Content-Type': 'application/json'}
        payload = {'network': int(network_id), 'phone': phone, 'amount': amount, 'ref': f"AIR_{random.randint(10000, 99999)}"}
        response = requests.post(url, json=payload, headers=headers, timeout=15)
        
        if response.status_code == 200:
            new_txn = Transaction(reference=payload['ref'], amount=amount, txn_type="Debit", status="Success", user_id=user.user_id)
            db.add(new_txn)
            db.commit()
            return jsonify({"status": "success", "message": "Airtime purchase successful"})
        
        return jsonify({"error": "Provider error", "details": response.text}), 400
    finally:
        db.close()

@app.route("/api/transactions/<user_id>", methods=["GET"])
def get_transactions(user_id):
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == user_id.strip()).first()
        if not user:
            return jsonify({"error": "User not found"}), 404
        
        history = db.query(Transaction).filter(Transaction.user_id == user.user_id).all()
        return jsonify({"transactions": [{"reference": t.reference, "amount": t.amount, "type": t.txn_type, "date": t.date.strftime("%b %d, %H:%M")} for t in history[::-1]]})
    finally:
        db.close()

@app.route("/api/balance/<user_id>", methods=["GET"])
def get_balance(user_id):
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == user_id.strip()).first()
        if not user:
            return jsonify({"error": "User not found"}), 404
        
        history = db.query(Transaction).filter(Transaction.user_id == user.user_id).all()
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
        if not user:
            return jsonify({"error": "User not found"}), 404
        
        user.set_pin(pin)
        db.commit()
        return jsonify({"status": "success", "message": "PIN updated"})
    finally:
        db.close()

# --- Monnify Integration Routes ---
@app.route("/api/monnify/initiate-payment", methods=["POST"])
def monnify_initiate_payment():
    data = request.get_json()
    uid = str(data.get('user_id', '')).strip()
    amount = float(data.get('amount', 0))
    
    if amount <= 0:
        return jsonify({"error": "Invalid amount"}), 400
    
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == uid).first()
        if not user:
            return jsonify({"error": "User not found"}), 404
        
        token = get_monnify_access_token()
        if not token:
            return jsonify({"error": "Failed to connect to payment gateway"}), 500
        
        base_url = os.getenv('MONNIFY_BASE_URL', 'https://sandbox.monnify.com')
        contract_code = os.getenv('MONNIFY_CONTRACT_CODE')
        
        url = f"{base_url.rstrip('/')}/api/v1/merchant/transactions/init-transaction"
        headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
        
        ref = f"MON_{random.randint(100000, 999999)}"
        payload = {
            "amount": amount,
            "customerName": f"User {uid}",
            "customerEmail": f"{uid}@vtuapp.local",
            "paymentReference": ref,
            "paymentDescription": "Wallet Funding",
            "currencyCode": "NGN",
            "contractCode": contract_code,
            "redirectUrl": "https://smeapi.com.ng"
        }
        
        res = requests.post(url, json=payload, headers=headers, timeout=15)
        if res.status_code == 200:
            response_data = res.json().get('response', {})
            return jsonify({"status": "success", "data": response_data})
        
        return jsonify({"error": "Payment initialization failed", "details": res.text}), 400
    finally:
        db.close()

@app.route("/api/monnify/reserve-account", methods=["POST"])
def reserve_account():
    data = request.get_json()
    uid = str(data.get('user_id', '')).strip()
    
    if not uid:
        return jsonify({"error": "User ID is required"}), 400
    
    db = get_db()
    try:
        user = db.query(User).filter(User.user_id == uid).first()
        if not user:
            return jsonify({"error": "User not found"}), 404

        if user.monnify_account_number:
            return jsonify({
                "status": "success",
                "account_number": user.monnify_account_number,
                "bank_name": user.monnify_bank_name,
                "account_name": user.monnify_account_name
            })
        
        token = get_monnify_access_token()
        if not token:
            return jsonify({"error": "Gateway connection error"}), 500
        
        base_url = os.getenv('MONNIFY_BASE_URL', 'https://sandbox.monnify.com')
        contract_code = os.getenv('MONNIFY_CONTRACT_CODE')
        
        url = f"{base_url.rstrip('/')}/api/v2/bank-transfer/reserved-accounts"
        headers = {'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
        
        payload = {
            "accountReference": f"ACC_{uid}_{random.randint(1000, 9999)}",
            "accountName": f"User {uid}",
            "currencyCode": "NGN",
            "contractCode": contract_code,
            "customerEmail": f"{uid}@vtuapp.local",
            "customerName": f"User {uid}",
            "bvn": "22334455667",
            "incomeSplitConfig": []
        }
        
        res = requests.post(url, json=payload, headers=headers, timeout=15)
        if res.status_code == 200:
            res_data = res.json().get('response', {})
            accounts = res_data.get('accounts', [])
            if accounts:
                bank_acc = accounts[0]
                user.monnify_account_number = bank_acc.get('accountNumber')
                user.monnify_bank_name = bank_acc.get('bankName')
                user.monnify_account_name = bank_acc.get('accountName')
                db.commit()
                
                return jsonify({
                    "status": "success",
                    "account_number": user.monnify_account_number,
                    "bank_name": user.monnify_bank_name,
                    "account_name": user.monnify_account_name
                })

        return jsonify({"error": "Failed to create reserved account", "details": res.text}), 400
    finally:
        db.close()

@app.route("/api/monnify/webhook", methods=["POST"])
def monnify_webhook():
    event_data = request.get_json()
    if event_data and event_data.get("eventType") == "SUCCESSFUL_TRANSACTION":
        payment_data = event_data.get("eventData", {})
        customer_email = payment_data.get("customer", {}).get("email", "")
        amount_paid = float(payment_data.get("amountPaid", 0))
        transaction_ref = payment_data.get("paymentReference")
        
        uid = customer_email.split("@")[0] if "@" in customer_email else customer_email
        
        db = get_db()
        try:
            user = db.query(User).filter(User.user_id == uid).first()
            if user:
                existing = db.query(Transaction).filter(Transaction.reference == transaction_ref).first()
                if not existing:
                    new_txn = Transaction(
                        reference=transaction_ref,
                        amount=amount_paid,
                        txn_type="Credit",
                        status="Success",
                        user_id=user.user_id
                    )
                    db.add(new_txn)
                    db.commit()
                    logger.info(f"Successfully credited user {uid} with NGN {amount_paid} via Monnify webhook.")
            return jsonify({"status": "success"}), 200
        except Exception as e:
            logger.error(f"Webhook processing error: {str(e)}")
        finally:
            db.close()
            
    return jsonify({"status": "ignored"}), 200

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    app.run(host="0.0.0.0", port=port, debug=False)
