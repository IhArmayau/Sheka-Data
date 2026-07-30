import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, ActivityIndicator, SafeAreaView, ScrollView, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { mockApi } from '../mockApi';

const NETWORKS = [
  { id: 1, name: 'MTN', logo: require('../../assets/images/mtn.png') },
  { id: 2, name: 'Airtel', logo: require('../../assets/images/airtel.png') },
  { id: 3, name: 'Glo', logo: require('../../assets/images/glo.png') },
  { id: 4, name: '9mobile', logo: require('../../assets/images/9mobile.png') }
];

const QUICK_AMOUNTS = [
  { amount: '50', cashback: '₦0.5 Cashback' },
  { amount: '100', cashback: '₦1 Cashback' },
  { amount: '200', cashback: '₦2 Cashback' },
  { amount: '500', cashback: '₦5 Cashback' },
  { amount: '1000', cashback: '₦10 Cashback' },
  { amount: '2000', cashback: '₦20 Cashback' }
];

const AirtimeScreen = ({ route, navigation }: any) => {
  const { userId } = route?.params || {};

  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [networkId, setNetworkId] = useState(1);
  const [loading, setLoading] = useState(false);

  const handleAirtimePurchase = async () => {
    if (!networkId) return Alert.alert("Error", "Please select a network");
    if (phone.length < 11) return Alert.alert("Error", "Enter a valid 11-digit phone number");
    if (!amount || parseFloat(amount) < 50) return Alert.alert("Error", "Minimum amount is ₦50");

    setLoading(true);
    try {
      // 1. Check if user has configured a transaction PIN
      const pinStatusRes: any = await mockApi.post('/api/check-user-pin', { user_id: userId });
      const hasPin = pinStatusRes?.data?.has_pin ?? pinStatusRes?.has_pin ?? true;

      if (!hasPin) {
        setLoading(false);
        Alert.alert(
          "Transaction PIN Required",
          "You need to set up a transaction PIN before performing this action.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Set PIN Now",
              onPress: () => navigation.navigate('CreatePin', { userId })
            }
          ]
        );
        return;
      }

      // 2. Package action payload matching the smeapi.com.ng specification
      const actionPayload = {
        endpoint: '/api/airtime',
        data: {
          user_id: userId,
          network: networkId,
          phone: phone,
          amount: parseFloat(amount),
          airtime_type: "VTU",
          ported_number: false,
          ref: `AIRTIME-${Date.now()}`
        }
      };

      setLoading(false);
      navigation.navigate('PinVerification', {
        actionPayload,
        onSuccessRoute: 'HomeMain'
      });

    } catch (error: any) {
      setLoading(false);
      // Fallback: If check-user-pin endpoint doesn't exist yet in local mock, proceed directly to PIN verification
      const actionPayload = {
        endpoint: '/api/airtime',
        data: {
          user_id: userId,
          network: networkId,
          phone: phone,
          amount: parseFloat(amount),
          airtime_type: "VTU",
          ported_number: false,
          ref: `AIRTIME-${Date.now()}`
        }
      };
      navigation.navigate('PinVerification', {
        actionPayload,
        onSuccessRoute: 'HomeMain'
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Airtime</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('History', { userId })}>
          <Text style={styles.historyText}>History</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Network Selector Tabs */}
        <View style={styles.networkContainer}>
          {NETWORKS.map((net) => (
            <TouchableOpacity
              key={net.id}
              style={[styles.netBtn, networkId === net.id && styles.selectedNet]}
              onPress={() => setNetworkId(net.id)}
            >
              <Image 
                source={net.logo} 
                style={styles.netLogo} 
                resizeMode="contain" 
              />
            </TouchableOpacity>
          ))}
        </View>

        {/* Phone Input Box */}
        <View style={styles.inputWrapper}>
          <Ionicons name="call-outline" size={20} color="#64748B" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Enter phone number"
            placeholderTextColor="#94A3B8"
            value={phone}
            onChangeText={setPhone}
            keyboardType="numeric"
            maxLength={11}
          />
          <Ionicons name="person-outline" size={20} color="#0D9488" />
        </View>

        {/* Quick Amount Grid */}
        <Text style={styles.sectionLabel}>Top up</Text>
        <View style={styles.gridContainer}>
          {QUICK_AMOUNTS.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.gridCard, amount === item.amount && styles.selectedGridCard]}
              onPress={() => setAmount(item.amount)}
            >
              <Text style={styles.cashbackBadge}>{item.cashback}</Text>
              <Text style={[styles.gridAmount, amount === item.amount && styles.selectedGridAmount]}>₦{item.amount}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Custom Amount Input */}
        <View style={styles.inputWrapper}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#1E293B', marginRight: 8 }}>₦</Text>
          <TextInput
            style={[styles.input, { borderWidth: 0, backgroundColor: 'transparent', paddingHorizontal: 0 }]}
            placeholder="50 - 500,000"
            placeholderTextColor="#94A3B8"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
          />
        </View>

        {/* Action Button */}
        <TouchableOpacity style={[styles.btn, { marginTop: 30 }]} onPress={handleAirtimePurchase} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Pay ₦{amount ? Number(amount).toLocaleString() : '0'}</Text>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 15, alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  backBtn: { marginRight: 12 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#1E293B' },
  historyText: { fontSize: 15, fontWeight: '600', color: '#0D9488' },
  content: { padding: 20 },
  networkContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  netBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 8, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 24, backgroundColor: '#FFFFFF', width: '23%', justifyContent: 'center', height: 48, overflow: 'hidden' },
  selectedNet: { backgroundColor: '#F0FDFA', borderColor: '#0D9488' },
  netLogo: { width: '100%', height: '100%', borderRadius: 20 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 4, marginBottom: 16 },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, height: 50, fontSize: 16, color: '#1E293B' },
  sectionLabel: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 12 },
  gridContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 10 },
  gridCard: { width: '31%', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 16, padding: 12, alignItems: 'center', marginBottom: 12 },
  selectedGridCard: { backgroundColor: '#F0FDFA', borderColor: '#0D9488' },
  cashbackBadge: { fontSize: 10, fontWeight: '600', color: '#0D9488', backgroundColor: '#E0F2F1', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, marginBottom: 6 },
  gridAmount: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
  selectedGridAmount: { color: '#0D9488' },
  btn: { backgroundColor: '#0D9488', padding: 18, borderRadius: 16, alignItems: 'center', shadowColor: '#0D9488', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8, elevation: 3 },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 }
});

export default AirtimeScreen;
