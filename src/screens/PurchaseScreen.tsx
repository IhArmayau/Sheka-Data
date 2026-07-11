import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const API_BASE_URL = 'https://sheka-data.onrender.com';

export default function PurchaseScreen({ route, navigation }) {
  const { serviceType } = route.params;
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');
  const [network, setNetwork] = useState('MTN');
  const [planCode, setPlanCode] = useState('1001');
  const [loading, setLoading] = useState(false);

  // Expanded Plan Catalog based on your documentation screenshots
  const planCatalog = {
    'MTN': [{id:'5000', cap:'500MB'}, {id:'1001', cap:'1GB'}, {id:'6666', cap:'2GB'}, {id:'3333', cap:'3GB'}, {id:'9999', cap:'5GB'}, {id:'7777', cap:'7GB'}, {id:'1110', cap:'10GB'}, {id:'1515', cap:'15GB'}, {id:'424', cap:'20GB'}, {id:'3030', cap:'30GB'}, {id:'360', cap:'75GB'}],
    'GLO': [{id:'199', cap:'200MB'}, {id:'198', cap:'500MB'}, {id:'194', cap:'1GB'}, {id:'195', cap:'2GB'}, {id:'196', cap:'3GB'}, {id:'197', cap:'5GB'}, {id:'200', cap:'10GB'}],
    'AIRTEL': [{id:'163', cap:'500MB'}, {id:'145', cap:'1GB'}, {id:'146', cap:'2GB'}, {id:'147', cap:'3GB'}, {id:'148', cap:'4GB'}, {id:'150', cap:'10GB'}, {id:'405', cap:'18GB'}, {id:'404', cap:'25GB'}],
    '9MOBILE': [{id:'999', cap:'Default'}] // Placeholder for 9Mobile
  };

  const getNetworkId = (name) => {
    const map = { 'MTN': 1, 'GLO': 2, 'AIRTEL': 4, '9MOBILE': 3 };
    return map[name] || 1;
  };

  const handlePurchase = async () => {
    if (phone.length < 11 || !amount || pin.length < 4) {
      Alert.alert('Error', 'Please enter valid details and 4-6 digit PIN.');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/purchase`, {
        user_id: 'user_123',
        network: getNetworkId(network),
        phone: phone,
        amount: parseFloat(amount),
        plan_code: planCode,
        pin: pin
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
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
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
              onPress={() => { setNetwork(n); setPlanCode(planCatalog[n][0].id); }}
            >
              <Text style={[styles.networkText, network === n && {color: '#fff'}]}>{n}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {serviceType === 'Data' && (
          <>
            <Text style={styles.label}>Select Data Plan</Text>
            <View style={styles.planContainer}>
              {planCatalog[network].map((p) => (
                <TouchableOpacity
                  key={p.id}
                  style={[styles.planBtn, planCode === p.id && styles.activePlan]}
                  onPress={() => setPlanCode(p.id)}
                >
                  <Text style={[styles.planText, planCode === p.id && {color: '#fff'}]}>{p.cap}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        <TextInput style={styles.input} placeholder="Mobile Number" keyboardType="numeric" value={phone} onChangeText={setPhone} maxLength={11} />
        <TextInput style={styles.input} placeholder="Amount (₦)" keyboardType="numeric" value={amount} onChangeText={setAmount} />
        <TextInput style={styles.input} placeholder="Enter PIN" keyboardType="numeric" value={pin} onChangeText={setPin} secureTextEntry maxLength={6} />

        <TouchableOpacity style={styles.button} onPress={handlePurchase} disabled={loading}>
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
  planContainer: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20 },
  planBtn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, borderWidth: 1, borderColor: '#CBD5E1', marginBottom: 10, marginRight: 10 },
  activePlan: { backgroundColor: '#1E293B', borderColor: '#1E293B' },
  planText: { fontSize: 12, fontWeight: '600' },
  input: { backgroundColor: '#fff', padding: 18, borderRadius: 16, marginBottom: 15, borderWidth: 1, borderColor: '#E2E8F0' },
  button: { backgroundColor: '#0D9488', padding: 18, borderRadius: 16, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' }
});
