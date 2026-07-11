import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';

// Production-ready API URL with local development fallback
const API_BASE_URL = process.env.API_URL || 'http://127.0.0.1:8000';
const userId = 'user_123';

// Pre-calculating constants for performance
const ITEM_HEIGHT = 75; // height: 75
const ITEM_MARGIN = 12; // marginBottom: 12
const TOTAL_ITEM_SIZE = ITEM_HEIGHT + ITEM_MARGIN;

export default function HistoryScreen() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const response = await axios.get(`${API_BASE_URL}/api/transactions/${userId}`);
      setTransactions(response.data.transactions);
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchTransactions();
    }, [fetchTransactions])
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Transaction History</Text>

      {loading ? (
        <ActivityIndicator size="large" color="#0D9488" style={{ marginTop: 50 }} />
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Could not load history.</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={fetchTransactions}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item: any) => item.reference}
          showsVerticalScrollIndicator={false}
          bounces={false}
          // The magic for stable, professional performance:
          getItemLayout={(data, index) => ({
            length: TOTAL_ITEM_SIZE,
            offset: TOTAL_ITEM_SIZE * index,
            index,
          })}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <View style={styles.leftContainer}>
                <View style={[styles.iconContainer, { backgroundColor: item.type === 'Debit' ? '#FEE2E2' : '#E0F2F1' }]}>
                  <MaterialIcons
                    name={item.type === 'Debit' ? "arrow-upward" : "arrow-downward"}
                    size={20}
                    color={item.type === 'Debit' ? "#DC2626" : "#0D9488"}
                  />
                </View>
                <View style={styles.textContainer}>
                  <Text style={styles.itemTitle}>{item.type === 'Debit' ? 'Purchase' : 'Wallet Funding'}</Text>
                  <Text style={styles.itemDate}>{item.date}</Text>
                </View>
              </View>
              <Text style={[styles.amount, { color: item.type === 'Debit' ? '#DC2626' : '#0D9488' }]}>
                {item.type === 'Debit' ? '-' : '+'}₦{item.amount.toLocaleString()}
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <Text style={{ textAlign: 'center', marginTop: 20, color: '#64748B' }}>
              No transactions found.
            </Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 20 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 20, color: '#1E293B' },
  item: {
    height: ITEM_HEIGHT, // Fixed height for layout stability
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: ITEM_MARGIN,
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  leftContainer: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { padding: 10, borderRadius: 12 },
  textContainer: { marginLeft: 14 },
  itemTitle: { fontSize: 15, fontWeight: '600', color: '#1E293B' },
  itemDate: { fontSize: 12, color: '#64748B', marginTop: 2 },
  amount: { fontSize: 15, fontWeight: '700' },
  errorContainer: { alignItems: 'center', marginTop: 50 },
  errorText: { color: '#64748B', marginBottom: 10 },
  retryBtn: { backgroundColor: '#0D9488', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8 },
  retryText: { color: '#FFFFFF', fontWeight: '700' }
});
