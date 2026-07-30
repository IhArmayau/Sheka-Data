import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Share,
  Clipboard,
  Alert,
  ScrollView,
  RefreshControl,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { mockApi } from '../mockApi';

export default function ReferralsScreen({ route, navigation }: any) {
  const [userReferralCode, setUserReferralCode] = useState(route?.params?.referralCode || '');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalReferrals: 0,
    totalEarned: '₦0.00',
    pendingBonus: '₦0.00'
  });
  const [referredUsers, setReferredUsers] = useState<any[]>([]);

  const referralLink = `https://shekadata.com/register?ref=${userReferralCode || 'USER'}`;

  const fetchReferralData = async () => {
    try {
      const userId = await SecureStore.getItemAsync('user_id');
      if (!userId) {
        setLoading(false);
        setRefreshing(false);
        return;
      }

      const response = await mockApi.get(`/api/referrals/${userId}`);
      if (response && response.data) {
        const uniqueCode = response.data.referral_code || response.data.username || `REF_${userId.slice(-6)}`;
        setUserReferralCode(uniqueCode);

        setStats({
          totalReferrals: response.data.total_referrals || 0,
          totalEarned: response.data.total_earned || '₦0.00',
          pendingBonus: response.data.pending_bonus || '₦0.00'
        });
        setReferredUsers(response.data.referred_users || []);
      }
    } catch (error: any) {
      console.log('Error fetching referral data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchReferralData();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchReferralData();
  };

  const handleCopyCode = () => {
    if (!userReferralCode) return;
    Clipboard.setString(userReferralCode);
    Alert.alert('Success', 'Referral code copied to clipboard!');
  };

  const handleCopyLink = () => {
    if (!userReferralCode) return;
    Clipboard.setString(referralLink);
    Alert.alert('Success', 'Referral link copied to clipboard!');
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Join Sheka Data using my referral link and enjoy seamless data and utility purchases: ${referralLink}`,
      });
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Top Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Referral Program</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading && !refreshing ? (
        <View style={styles.loaderContainer}>
          <ActivityIndicator size="large" color="#059669" />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#059669" />}
        >
          {/* Banner Card */}
          <View style={styles.bannerCard}>
            <View style={styles.bannerIconContainer}>
              <Ionicons name="gift" size={28} color="#059669" />
            </View>
            <Text style={styles.bannerTitle}>How Referrals Work</Text>
            <Text style={styles.bannerSubtitle}>
              1. Share your unique referral code or link with friends.{'\n'}
              2. When they register and fund their wallet or buy data/utilities, they become your referral.{'\n'}
              3. Earn commission bonuses instantly into your account balance!
            </Text>
          </View>

          {/* Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{stats.totalReferrals}</Text>
              <Text style={styles.statLabel}>Total Referrals</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={[styles.statValue, { color: '#059669' }]}>{stats.totalEarned}</Text>
              <Text style={styles.statLabel}>Total Earned</Text>
            </View>
          </View>

          {/* Referral Code Section */}
          <Text style={styles.sectionLabel}>Your Referral Code</Text>
          <View style={styles.codeContainer}>
            <Text style={styles.codeText}>{userReferralCode || 'Loading...'}</Text>
            <TouchableOpacity style={styles.copyButton} onPress={handleCopyCode} activeOpacity={0.8}>
              <Ionicons name="copy-outline" size={16} color="#FFFFFF" />
              <Text style={styles.copyButtonText}>Copy Code</Text>
            </TouchableOpacity>
          </View>

          {/* Referral Link Section */}
          <Text style={styles.sectionLabel}>Your Referral Link</Text>
          <View style={styles.linkCard}>
            <Text style={styles.linkText} numberOfLines={1}>{referralLink}</Text>
            <View style={styles.linkActions}>
              <TouchableOpacity style={styles.iconActionBtn} onPress={handleCopyLink}>
                <Ionicons name="link" size={18} color="#059669" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.shareActionBtn} onPress={handleShare}>
                <Ionicons name="share-social" size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Referred Users History */}
          <Text style={[styles.sectionLabel, { marginTop: 20 }]}>Referral History</Text>
          {referredUsers.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No referrals yet. Share your link to start earning!</Text>
            </View>
          ) : (
            referredUsers.map((item) => (
              <View key={item.id} style={styles.historyCard}>
                <View>
                  <Text style={styles.historyName}>{item.name}</Text>
                  <Text style={styles.historyDate}>{item.date}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.historyBonus}>{item.bonus}</Text>
                  <Text style={[styles.historyStatus, item.status === 'Active' ? { color: '#059669' } : { color: '#D97706' }]}>
                    {item.status}
                  </Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
  contentContainer: { padding: 20 },
  bannerCard: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20
  },
  bannerIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12
  },
  bannerTitle: { fontSize: 18, fontWeight: '700', color: '#065F46', marginBottom: 6 },
  bannerSubtitle: { fontSize: 13, color: '#047857', textAlign: 'center', lineHeight: 20, fontWeight: '500' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  statBox: {
    backgroundColor: '#FFFFFF',
    flex: 0.48,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center'
  },
  statValue: { fontSize: 20, fontWeight: '700', color: '#0F172A', marginBottom: 4 },
  statLabel: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  sectionLabel: { fontSize: 13, fontWeight: '600', color: '#64748B', marginBottom: 8 },
  codeContainer: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    marginBottom: 16
  },
  codeText: { fontSize: 16, fontWeight: '700', color: '#0F172A', letterSpacing: 1 },
  copyButton: {
    backgroundColor: '#059669',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8
  },
  copyButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14, marginLeft: 6 },
  linkCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6
  },
  linkText: { fontSize: 14, color: '#64748B', flex: 1, marginRight: 10, fontWeight: '500' },
  linkActions: { flexDirection: 'row', alignItems: 'center' },
  iconActionBtn: { padding: 10, backgroundColor: '#ECFDF5', borderRadius: 8, marginRight: 6 },
  shareActionBtn: { padding: 10, backgroundColor: '#059669', borderRadius: 8 },
  emptyContainer: { padding: 20, alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0' },
  emptyText: { fontSize: 13, color: '#94A3B8', textAlign: 'center', fontWeight: '500' },
  historyCard: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0'
  },
  historyName: { fontSize: 14, fontWeight: '700', color: '#0F172A', marginBottom: 2 },
  historyDate: { fontSize: 11, color: '#94A3B8', fontWeight: '500' },
  historyBonus: { fontSize: 14, fontWeight: '700', color: '#059669', marginBottom: 2 },
  historyStatus: { fontSize: 11, fontWeight: '600' }
});
