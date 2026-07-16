import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';

export default function ElectricityScreen({ navigation }) {
  const [provider, setProvider] = useState('');
  const [meterType, setMeterType] = useState('');
  const [meterNumber, setMeterNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handlePurchase = async () => {
    if (!provider || !meterType || !meterNumber || !amount) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setIsLoading(true);
    // Add your API logic here using the 'https://smeapi.com.ng/api/electricity/' endpoint
    // Remember to call '/verify/' first as per your API documentation
    setTimeout(() => {
      setIsLoading(false);
      Alert.alert("Success", "Electricity purchase processed successfully");
    }, 2000);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Electricity Payment</Text>
      
      <TextInput 
        style={styles.input} 
        placeholder="Provider (e.g., AEDC, KEDC)" 
        value={provider} 
        onChangeText={setProvider} 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Meter Type (Prepaid/Postpaid)" 
        value={meterType} 
        onChangeText={setMeterType} 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Meter Number" 
        keyboardType="numeric"
        value={meterNumber} 
        onChangeText={setMeterNumber} 
      />
      <TextInput 
        style={styles.input} 
        placeholder="Amount" 
        keyboardType="numeric"
        value={amount} 
        onChangeText={setAmount} 
      />

      <TouchableOpacity style={styles.button} onPress={handlePurchase} disabled={isLoading}>
        {isLoading ? (
          <ActivityIndicator color="#FFF" />
        ) : (
          <Text style={styles.buttonText}>Pay Now</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#F8FAFC' },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 20, color: '#1E293B' },
  input: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  button: {
    backgroundColor: '#0D9488',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center'
  },
  buttonText: { color: '#FFFFFF', fontWeight: '600', fontSize: 16 }
});
