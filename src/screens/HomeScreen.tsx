import React, { useState, useRef, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Dimensions, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';

const { width } = Dimensions.get('window');
const API_BASE_URL = 'https://sheka-data.onrender.com';

const promoData = [
  { id: '1', title: 'Welcome to Sheka Data', cta: 'Fast • Secure • Affordable 🚀', icon: 'rocket' },
  { id: '2', title: 'MTN SME Data', cta: 'From ₦450/GB 📶', icon: 'wifi' },
  { id: '3', title: 'Refer & Earn', cta: 'Invite friends & earn rewards 🎁', icon: 'people' },
  { id: '4', title: '24/7 Instant Delivery', cta: 'Purchase in seconds ⚡', icon: 'flash' },
  { id: '5', title: 'Fund Wallet', cta: 'Top up instantly via transfer 💳', icon: 'wallet' },
];

export default function HomeScreen({ navigation, route }) {
  // Use a fallback to ensure we capture the ID even if passed through different nesting layers
  const userId = route.params?.userId || '';

  // DEBUG LOG: This will tell us if the ID is missing
  console.log("HomeScreen - Current userId:", userId);

  const [balance, setBalance] = useState(0);
  const [showBalance, setShowBalance] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const fetchDashboardData = async () => {
    if (!userId) {
      console.error("fetchDashboardData: No userId found!");
      setLoading(false);
      return;
    }
    
    try {
      const [balanceRes, txnRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/api/balance/${userId}`),
        axios.get(`${API_BASE_URL}/api/transactions/${userId}`)
      ]);
      setBalance(balanceRes.data.balance);
      setTransactions(txnRes.data.transactions);
      setError(false);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => {
        const next = (prev + 1) % promoData.length;
        flatListRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, [userId])
  );

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <Text style={styles.greeting}>{getGreeting()}, Habibu 👋</Text>
        <TouchableOpacity><Ionicons name="notifications-outline" size={24} color="#1E293B" /></TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={fetchDashboardData} />}
      >
        {loading ? (
          <ActivityIndicator size="large" color="#0D9488" style={{ marginTop: 50 }} />
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>Unable to load dashboard.</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={fetchDashboardData}>
              <Text style={styles.retryText}>Retry Connection</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.premiumCard}>
              <Text style={styles.cardLabel}>Available Balance</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 8 }}>
                <Text style={styles.balanceAmount}>{showBalance ? `₦ ${balance.toLocaleString()}` : '₦ •••••'}</Text>
                <TouchableOpacity onPress={() => setShowBalance(!showBalance)} style={{ marginLeft: 8 }}>
                  <MaterialIcons name={showBalance ? "visibility" : "visibility-off"} size={24} color="#94A3B8" />
                </TouchableOpacity>
              </View>
              <TouchableOpacity style={styles.addMoneyBtn} onPress={() => navigation.navigate('Wallet')}>
                <Text style={styles.addMoneyText}>+ Add Money</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.grid}>
              <FeatureButton label="Airtime" iconName="call" onPress={() => navigation.navigate('Purchase', { serviceType: 'Airtime', userId })} />
              <FeatureButton label="Data" iconName="phone-portrait" onPress={() => navigation.navigate('Purchase', { serviceType: 'Data', userId })} />
              <FeatureButton label="Cable" iconName="tv-outline" onPress={() => navigation.navigate('Purchase', { serviceType: 'Cable', userId })} />
              <TouchableOpacity style={styles.featureButton} onPress={() => navigation.navigate('Services')}>
                <View style={styles.iconWrapper}><Ionicons name="apps" size={24} color="#0D9488" /></View>
                <Text style={styles.buttonText}>More</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              ref={flatListRef}
              data={promoData}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              onMomentumScrollEnd={(e) => setActiveIndex(Math.round(e.nativeEvent.contentOffset.x / (width - 40)))}
              contentContainerStyle={{ paddingHorizontal: 20, marginBottom: 15 }}
              renderItem={({ item }) => (
                <View style={[styles.banner, { width: width - 40 }]}>
                  <Ionicons name={item.icon as any} size={80} color="#CCFBF1" style={styles.bgIcon} />
                  <View style={styles.bannerContent}>
                    <View>
                      <Text style={styles.bannerTitle}>{item.title}</Text>
                      <Text style={styles.bannerCta}>{item.cta}</Text>
                    </View>
                    <Ionicons name={item.icon as any} size={24} color="#0D9488" />
                  </View>
                </View>
              )}
            />

            <View style={styles.dotsContainer}>
              {promoData.map((_, index) => (
                <View key={index} style={[styles.dot, activeIndex === index && styles.activeDot]} />
              ))}
            </View>

            <View style={styles.historyContainer}>
              <Text style={styles.sectionTitle}>Recent Transactions</Text>
              {transactions.slice(0, 3).map((item: any) => (
                <View key={item.reference} style={styles.transactionItem}>
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Ionicons name="wallet" size={20} color="#64748B" style={{ marginRight: 12 }} />
                    <View>
                      <Text style={styles.transTitle}>{item.type === 'Debit' ? 'Purchase' : 'Wallet Funding'}</Text>
                      <Text style={styles.transDate}>{item.date}</Text>
                    </View>
                  </View>
                  <Text style={{ color: item.type === 'Debit' ? '#DC2626' : '#0D9488', fontWeight: '700' }}>
                    {item.type === 'Debit' ? '-' : '+'}₦{item.amount.toLocaleString()}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function FeatureButton({ label, iconName, onPress }) {
  return (
    <TouchableOpacity style={styles.featureButton} onPress={onPress}>
      <View style={styles.iconWrapper}><Ionicons name={iconName} size={24} color="#0D9488" /></View>
      <Text style={styles.buttonText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20 },
  greeting: { fontSize: 20, fontWeight: '700', color: '#1E293B' },
  premiumCard: { backgroundColor: '#1E293B', margin: 20, padding: 24, borderRadius: 24 },
  cardLabel: { color: '#94A3B8', fontSize: 12 },
  balanceAmount: { color: '#FFFFFF', fontSize: 36, fontWeight: '800' },
  addMoneyBtn: { backgroundColor: '#334155', padding: 12, borderRadius: 12, alignItems: 'center', marginTop: 15 },
  addMoneyText: { color: '#FFFFFF', fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingHorizontal: 20 },
  featureButton: { width: '22%', alignItems: 'center', marginBottom: 20 },
  iconWrapper: { backgroundColor: '#E0F2F1', padding: 12, borderRadius: 14 },
  buttonText: { marginTop: 8, fontSize: 12, fontWeight: '500', color: '#475569' },
  banner: { backgroundColor: '#F0FDFA', paddingVertical: 18, paddingHorizontal: 18, height: 110, borderRadius: 16, marginHorizontal: 20, borderWidth: 1, borderColor: '#CCFBF1', overflow: 'hidden' },
  bgIcon: { position: 'absolute', right: -10, top: -10, opacity: 0.5 },
  bannerContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flex: 1 },
  bannerTitle: { fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 2 },
  bannerCta: { fontSize: 11, fontWeight: '600', color: '#0D9488' },
  dotsContainer: { flexDirection: 'row', justifyContent: 'center', marginVertical: 15 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#CBD5E1', marginHorizontal: 4 },
  activeDot: { width: 20, backgroundColor: '#0D9488' },
  historyContainer: { flex: 1, paddingHorizontal: 20, paddingBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 10 },
  transactionItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFF', padding: 15, borderRadius: 16, marginBottom: 10, borderWidth: 1, borderColor: '#F1F5F9' },
  transTitle: { fontWeight: '600', color: '#1E293B' },
  transDate: { fontSize: 12, color: '#64748B' },
  errorContainer: { alignItems: 'center', marginTop: 50 },
  errorText: { color: '#64748B', marginBottom: 10 },
  retryBtn: { backgroundColor: '#0D9488', padding: 12, borderRadius: 8 },
  retryText: { color: '#FFFFFF', fontWeight: '700' }
});
