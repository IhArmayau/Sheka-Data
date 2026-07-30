import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, SafeAreaView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { mockApi } from '../mockApi';

// Pre-calculating constants for performance
const ITEM_HEIGHT = 75;
const ITEM_MARGIN = 12;
const TOTAL_ITEM_SIZE = ITEM_HEIGHT + ITEM_MARGIN;

export default function HistoryScreen({ route }: any) {
  // Extract userId from navigation params passed from App.tsx
  const userId = route?.params?.userId || '';

  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchTransactions = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const response: any = await mockApi.get(`/api/transactions/${userId}`);
      // Safely parse transactions from any response structure
      const txList = response?.transactions || response?.data?.transactions || (Array.isArray(response) ? response : []);
      setTransactions(txList);
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [userId]);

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
          keyExtractor={(item: any, index) => item.reference || index.toString()}
          showsVerticalScrollIndicator={false}
          bounces={false}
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
                  <Text style={styles.itemDate}>{item.date || 'Today'}</Text>
                </View>
              </View>
              <Text style={[styles.amount, { color: item.type === 'Debit' ? '#DC2626' : '#0D9488' }]}>
                {item.type === 'Debit' ? '-' : '+'}₦{(item.amount || 0).toLocaleString()}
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
    height: ITEM_HEIGHT,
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
