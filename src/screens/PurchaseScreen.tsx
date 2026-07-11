import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

// Updated to use environment variable for production readiness with local fallback
const API_BASE_URL = process.env.API_URL || 'http://127.0.0.1:8000';

export default function PurchaseScreen({ route, navigation }) {
  const { serviceType } = route.params; // 'Airtime' or 'Data'
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [network, setNetwork] = useState('MTN');
  const [selectedPlanType, setSelectedPlanType] = useState('SME');
  const [loading, setLoading] = useState(false);

  const handlePurchase = async () => {
    if (phone.length < 11 || !amount) {
      Alert.alert('Error', 'Please enter a valid phone number and amount');
      return;
    }

    setLoading(true);
    try {
      const serviceDescription = serviceType === 'Airtime'
        ? `Airtime - ${network}`
        : `${serviceType} - ${network} ${selectedPlanType}`;

      await axios.post(`${API_BASE_URL}/api/purchase`, {
        user_id: 'user_123',
        service: serviceDescription,
        phone,
        amount: parseFloat(amount)
      });
      Alert.alert('Success', `${serviceType} purchase was successful!`);
      navigation.goBack();
    } catch (error: any) {
      const message = error.response?.data?.error || 'Transaction failed.';
      Alert.alert('Error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Ionicons name="arrow-back" size={28} color="#1E293B" />
      </TouchableOpacity>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{serviceType} Top-up</Text>

        <Text style={styles.label}>Select Network</Text>
        <View style={styles.networkRow}>
          {['MTN', 'GLO', 'AIRTEL', '9MOBILE'].map((n) => (
            <TouchableOpacity
              key={n}
              style={[styles.networkBtn, network === n && styles.activeNetwork]}
              onPress={() => setNetwork(n)}
            >
              <Text style={[styles.networkText, network === n && {color: '#fff'}]}>{n}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {serviceType !== 'Airtime' && (
          <>
            <Text style={styles.label}>Plan Type</Text>
            <View style={styles.planRow}>
              {['SME', 'GIFTING', 'PROMO'].map((p) => (
                <TouchableOpacity
                  key={p}
                  style={[styles.planBtn, selectedPlanType === p && styles.activePlan]}
                  onPress={() => setSelectedPlanType(p)}
                >
                  <Text style={[styles.planText, selectedPlanType === p && {color: '#fff'}]}>{p}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        <TextInput
          style={styles.input}
          placeholder="Mobile Number"
          keyboardType="numeric"
          value={phone}
          onChangeText={setPhone}
        />
        <TextInput
          style={styles.input}
          placeholder="Amount (₦)"
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handlePurchase}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Purchase</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#F8FAFC' },
  backButton: { marginBottom: 15 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 20, color: '#1E293B' },
  label: { fontSize: 14, fontWeight: '600', color: '#475569', marginBottom: 8 },
  networkRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  networkBtn: { padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1', width: '23%', alignItems: 'center' },
  activeNetwork: { backgroundColor: '#0D9488', borderColor: '#0D9488' },
  networkText: { fontSize: 10, fontWeight: '700' },
  planRow: { flexDirection: 'row', marginBottom: 20 },
  planBtn: { paddingVertical: 8, paddingHorizontal: 15, borderRadius: 20, borderWidth: 1, borderColor: '#CBD5E1', marginRight: 10 },
  activePlan: { backgroundColor: '#1E293B', borderColor: '#1E293B' },
  planText: { fontSize: 12, fontWeight: '600' },
  input: { backgroundColor: '#fff', padding: 18, borderRadius: 16, marginBottom: 15, borderWidth: 1, borderColor: '#E2E8F0' },
  button: { backgroundColor: '#0D9488', padding: 18, borderRadius: 16, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' }
});
