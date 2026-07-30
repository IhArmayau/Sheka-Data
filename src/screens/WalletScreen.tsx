import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Alert,
  Clipboard,
  ScrollView,
  RefreshControl
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { mockApi } from '../mockApi';

export default function WalletScreen({ route }: any) {
  const userId = route?.params?.userId || '';
  const [loading, setLoading] = useState(false);
  const [balance, setBalance] = useState(0);
  const [accountNumber, setAccountNumber] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountName, setAccountName] = useState('');

  const fetchWalletData = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      // Fetch Balance
      const balResponse: any = await mockApi.get(`/api/balance/${userId}`);
      const balData = balResponse?.balance ?? balResponse?.data?.balance ?? 0;
      setBalance(balData);

      // Fetch or Generate Dedicated Reserved Account
      const accResponse: any = await mockApi.post(`/api/monnify/reserve-account`, {
        user_id: userId
      });
      const accData = accResponse?.data || accResponse;
      if (accData?.account_number) {
        setAccountNumber(accData.account_number);
        setBankName(accData.bank_name || 'Monnify Bank');
        setAccountName(accData.account_name || `User ${userId}`);
      }
    } catch (error) {
      console.error("Error fetching wallet data:", error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useFocusEffect(
    useCallback(() => {
      fetchWalletData();
    }, [fetchWalletData])
  );

  const copyToClipboard = (text: string) => {
    Clipboard.setString(text);
    Alert.alert('Copied', 'Account number copied to clipboard!');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFC' }}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={fetchWalletData} tintColor="#0D9488" />
        }
      >
        <Text style={styles.headerTitle}>My Wallet</Text>
        
        {/* Balance Card */}
        <View style={styles.card}>
          <Text style={styles.label}>Available Balance</Text>
          <Text style={styles.amount}>₦ {balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</Text>
        </View>

        {/* Dedicated Account Card */}
        <View style={styles.accountCard}>
          <Text style={styles.accountCardTitle}>Fund via Bank Transfer</Text>
          <Text style={styles.accountInstructions}>
            Transfer money to your permanent account number below. Your wallet will be credited automatically.
          </Text>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Bank Name:</Text>
            <Text style={styles.detailValue}>{bankName || 'Loading...'}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Account Name:</Text>
            <Text style={styles.detailValue}>{accountName || 'Loading...'}</Text>
          </View>

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Account Number:</Text>
            <Text style={styles.accountNumberText}>{accountNumber || 'Generating...'}</Text>
          </View>

          {accountNumber ? (
            <TouchableOpacity
              style={styles.copyButton}
              onPress={() => copyToClipboard(accountNumber)}
            >
              <Text style={styles.copyButtonText}>Copy Account Number</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  headerTitle: { fontSize: 22, fontWeight: '700', color: '#1E293B', marginBottom: 20 },
  card: {
    backgroundColor: '#1E293B',
    padding: 25,
    borderRadius: 24,
    alignItems: 'center',
    elevation: 3,
    marginBottom: 20
  },
  label: { color: '#94A3B8', fontSize: 14 },
  amount: { color: '#FFFFFF', fontSize: 32, fontWeight: '800', marginTop: 8 },
  accountCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 1
  },
  accountCardTitle: { fontSize: 18, fontWeight: '700', color: '#1E293B', marginBottom: 8 },
  accountInstructions: { color: '#64748B', fontSize: 13, marginBottom: 15, lineHeight: 18 },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  detailLabel: { color: '#64748B', fontSize: 14, fontWeight: '500' },
  detailValue: { color: '#1E293B', fontSize: 14, fontWeight: '600' },
  accountNumberText: { color: '#0D9488', fontSize: 16, fontWeight: '800' },
  copyButton: {
    backgroundColor: '#F0FDFA',
    borderWidth: 1,
    borderColor: '#CCFBF1',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20
  },
  copyButtonText: { color: '#0D9488', fontWeight: '700', fontSize: 14 }
});
