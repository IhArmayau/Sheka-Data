import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';

// Live production URL
const API_BASE_URL = 'https://iharmayau-shekadata.hf.space';

export default function WalletScreen({ route }) {
  // Extract userId from navigation route params
  const userId = route?.params?.userId || '';
  
  const [loading, setLoading] = useState(false);
  const [amount, setAmount] = useState('');
  const [balance, setBalance] = useState(0);

  // Use useCallback to memoize the function
  const fetchBalance = useCallback(async () => {
    if (!userId) return;
    try {
      const response = await axios.get(`${API_BASE_URL}/api/balance/${userId}`);
      setBalance(response.data.balance);
    } catch (error) {
      console.error("Error fetching balance:", error);
    }
  }, [userId]);

  // useFocusEffect runs every time this screen comes into view
  useFocusEffect(
    useCallback(() => {
      fetchBalance();
    }, [fetchBalance])
  );

  const handleFundWallet = async () => {
    Keyboard.dismiss();
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount.');
      return;
    }
    if (!userId) {
      Alert.alert('Error', 'User ID not found.');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/fund-wallet`, {
        user_id: userId,
        amount: parseFloat(amount),
        payment_method: 'card'
      });
      Alert.alert('Success', 'Payment initialized: ' + response.data.data.reference);
      setAmount('');
      // Manually refresh balance after success
      fetchBalance();
    } catch (error) {
      console.error(error);
      Alert.alert('Connection Error', 'Could not reach the server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <View style={styles.container}>
            <Text style={styles.headerTitle}>Fund Wallet</Text>
            <View style={styles.card}>
              <Text style={styles.label}>Available Balance</Text>
              <Text style={styles.amount}>₦ {balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</Text>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Enter amount (e.g., 500)"
              placeholderTextColor="#94A3B8"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />

            <TouchableOpacity
              style={styles.actionButton}
              onPress={handleFundWallet}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? 'Processing...' : 'Continue to Payment'}
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#1E293B', marginBottom: 20 },
  card: {
    backgroundColor: '#1E293B',
    padding: 30,
    borderRadius: 24,
    alignItems: 'center',
    elevation: 3
  },
  label: { color: '#94A3B8', fontSize: 14 },
  amount: { color: '#FFFFFF', fontSize: 36, fontWeight: '800', marginTop: 8 },
  input: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 16,
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    fontSize: 16
  },
  actionButton: {
    backgroundColor: '#0D9488',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 25
  },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 }
});
