import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, ActivityIndicator, SafeAreaView, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const API_BASE_URL = 'https://iharmayau-shekadata.hf.space';

const CABLE_PROVIDERS = [
  { id: 'dstv', name: 'DStv' },
  { id: 'gotv', name: 'GOtv' },
  { id: 'startimes', name: 'StarTimes' }
];

const CableScreen = ({ route, navigation }) => {
  const { userId } = route.params || {};
  const [provider, setProvider] = useState(null);
  const [smartCard, setSmartCard] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  // Step 1: Verify the IUC Number
  const handleVerify = async () => {
    if (!provider) return Alert.alert("Error", "Select a provider");
    if (smartCard.length < 8) return Alert.alert("Error", "Enter a valid smart card number");

    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE_URL}/api/cable/verify`, {
        provider,
        iuc: smartCard
      });
      setCustomerName(response.data.customer_name);
      setVerified(true);
    } catch (error) {
      Alert.alert("Error", "Could not verify card. Check provider/number.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Final Purchase
  const handleCablePurchase = async () => {
    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/cable`, {
        user_id: userId,
        provider: provider,
        smart_card: smartCard
      });
      Alert.alert("Success", "Cable subscription successful!");
      navigation.goBack();
    } catch (error) {
      Alert.alert("Error", "Transaction failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={24} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Cable Subscription</Text>
      </View>
      <ScrollView style={styles.content}>
        <Text style={styles.label}>Select Provider</Text>
        <View style={styles.grid}>
          {CABLE_PROVIDERS.map((p) => (
            <TouchableOpacity key={p.id} style={[styles.btn, provider === p.id && styles.selected]} onPress={() => setProvider(p.id)}>
              <Text style={provider === p.id ? styles.selectedText : null}>{p.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
        
        <TextInput style={styles.input} placeholder="Smart Card Number" value={smartCard} onChangeText={(val) => { setSmartCard(val); setVerified(false); }} keyboardType="numeric" />
        
        {!verified ? (
          <TouchableOpacity style={styles.payBtn} onPress={handleVerify} disabled={loading}>
            {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Verify Smart Card</Text>}
          </TouchableOpacity>
        ) : (
          <View style={styles.verifiedBox}>
            <Text style={styles.customerText}>Customer: {customerName}</Text>
            <TouchableOpacity style={styles.payBtn} onPress={handleCablePurchase} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Pay Now</Text>}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', padding: 20, alignItems: 'center' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', marginLeft: 15 },
  content: { padding: 20 },
  label: { marginBottom: 10, color: '#666' },
  grid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  btn: { padding: 15, borderWidth: 1, borderColor: '#ddd', borderRadius: 10, width: '30%', alignItems: 'center' },
  selected: { backgroundColor: '#0D9488', borderColor: '#0D9488' },
  selectedText: { color: '#fff' },
  input: { backgroundColor: '#f9f9f9', padding: 15, borderRadius: 10, marginBottom: 20, borderWidth: 1, borderColor: '#eee' },
  payBtn: { backgroundColor: '#0D9488', padding: 15, borderRadius: 10, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: 'bold' },
  verifiedBox: { marginTop: 10 },
  customerText: { color: '#0D9488', fontWeight: '700', marginBottom: 15, textAlign: 'center' }
});

export default CableScreen;
