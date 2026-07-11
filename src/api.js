// src/api.js
const BASE_URL = "https://sheka-data.onrender.com";

export const api = {
  // Use this for Login
  login: (phone, password) => 
    fetch(`${BASE_URL}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, password }),
    }).then(res => res.json()),

  // Use this for checking balance
  getBalance: (userId) => 
    fetch(`${BASE_URL}/api/balance/${userId}`).then(res => res.json()),
    
  // Use this for transactions
  getTransactions: (userId) => 
    fetch(`${BASE_URL}/api/transactions/${userId}`).then(res => res.json()),
};
