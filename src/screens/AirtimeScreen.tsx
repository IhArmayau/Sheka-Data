import React, { useState, useRef } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, ActivityIndicator, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const API_BASE_URL = 'https://sheka-data.onrender.com';

const AirtimeScreen = ({ route, navigation }) => {
  // Retrieve passed parameters
  const { userId, networkId } = route.params || {};

  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState(['', '', '', '', '', '']);
  const pinInputs = useRef([]);
  const [loading, setLoading] = useState(false);

  const handlePinChange = (text, index) => {
    let newPin = [...pin];
    newPin[index] = text;
    setPin(newPin);
    if (text.length === 1 && index < 5) pinInputs.current[index + 1]?.focus();
    else if (text === '' && index > 0) pinInputs.current[index - 1]?.focus();
  };

  const handleAirtimePurchase = async () => {
    const fullPin = pin.join('');
    if (phone.length < 11) return Alert.alert("Error", "Enter a valid 11-digit phone number");
    if (!amount || parseFloat(amount) < 50) return Alert.alert("Error", "Minimum amount is ₦50");
    if (fullPin.length !== 6) return Alert.alert("Error", "Enter a 6-digit PIN");

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/airtime`, {
        user_id: userId,
        network: networkId,
        phone: phone,
        amount: parseFloat(amount),
        pin: fullPin
      });
      Alert.alert("Success", "Airtime purchase successful!");
      setPhone(''); setAmount(''); setPin(['', '', '', '', '', '']);
    } catch (error) {
      const msg = error.response?.data?.details || error.response?.data?.error || "Transaction failed";
      Alert.alert("Error", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Buy Airtime</Text>
      </View>

      <View style={styles.content}>
        <TextInput style={styles.input} placeholder="Phone Number" value={phone} onChangeText={setPhone} keyboardType="numeric" maxLength={11} />
        <TextInput style={styles.input} placeholder="Amount (₦)" value={amount} onChangeText={setAmount} keyboardType="numeric" />
        
        <Text style={styles.label}>Enter 6-Digit PIN</Text>
        <View style={styles.pinContainer}>
          {pin.map((digit, index) => (
            <TextInput 
              key={index} 
              ref={(el) => (pinInputs.current[index] = el)} 
              style={styles.pinBox} 
              keyboardType="numeric" 
              maxLength={1} 
              secureTextEntry 
              value={digit} 
              onChangeText={(text) => handlePinChange(text, index)}
            />
          ))}
        </View>
        
        <TouchableOpacity style={styles.btn} onPress={handleAirtimePurchase} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Pay ₦{amount || '0'}</Text>}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', padding: 20, alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', marginLeft: 15 },
  content: { padding: 20 },
  label: { marginBottom: 10, color: '#666' },
  input: { backgroundColor: '#f9f9f9', padding: 15, borderRadius: 10, marginBottom: 15, borderWidth: 1, borderColor: '#eee' },
  pinContainer: { flexDirection: 'row', justifyContent: 'center', marginBottom: 20 },
  pinBox: { width: 45, height: 45, borderWidth: 1, borderColor: '#ddd', borderRadius: 10, textAlign: 'center', fontSize: 20, marginHorizontal: 3 },
  btn: { backgroundColor: '#0D9488', padding: 15, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold' }
});

export default AirtimeScreen;
