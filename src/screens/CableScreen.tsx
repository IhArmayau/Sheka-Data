import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { mockApi } from '../mockApi';

const CABLE_PROVIDERS = [
  { id: 'dstv', name: 'DStv', color: '#1B365D' },
  { id: 'gotv', name: 'GOtv', color: '#00A651' },
  { id: 'startimes', name: 'StarTimes', color: '#FF6600' }
];

const CABLE_CATALOG: any = {
  'dstv': {
    'Hot offers': [
      { id: 'dstv_renew', name: 'DStv Renewal', type: 'custom', amount: 0 },
      { id: 'dstv_padi', name: 'DStv Padi', duration: '1 Month', amount: 4400 },
      { id: 'dstv_yanga', name: 'DStv Yanga', duration: '1 Month', amount: 6000 },
      { id: 'dstv_confam', name: 'DStv Confam', duration: '1 Month', amount: 11000 },
      { id: 'dstv_compact', name: 'DStv Compact', duration: '1 Month', amount: 19000 },
      { id: 'dstv_compact_plus', name: 'DStv Compact Plus', duration: '1 Month', amount: 30000 },
      { id: 'dstv_stream', name: 'DStv Stream Premium', duration: '1 Month', amount: 44500 }
    ],
    'Premium': [
      { id: 'dstv_prem_annual', name: 'DStv Premium', duration: '1 Year', amount: 500000 }
    ]
  },
  'gotv': {
    'Hot offers': [
      { id: 'gotv_smallie', name: 'GOtv Smallie', duration: '1 Month', amount: 1570 },
      { id: 'gotv_jolli', name: 'GOtv Jolli', duration: '1 Month', amount: 3300 },
      { id: 'gotv_max', name: 'GOtv Max', duration: '1 Month', amount: 4850 },
      { id: 'gotv_supa', name: 'GOtv Supa', duration: '1 Month', amount: 6400 }
    ],
    'Premium': [
      { id: 'gotv_supa_plus', name: 'GOtv Supa Plus', duration: '1 Month', amount: 9500 }
    ]
  },
  'startimes': {
    'Hot offers': [
      { id: 'st_nova', name: 'Nova', duration: '1 Month', amount: 1700 },
      { id: 'st_basic', name: 'Basic', duration: '1 Month', amount: 2600 },
      { id: 'st_smart', name: 'Smart', duration: '1 Month', amount: 3500 },
      { id: 'st_super', name: 'Super', duration: '1 Month', amount: 4500 }
    ],
    'Premium': [
      { id: 'st_chinese', name: 'Chinese', duration: '1 Month', amount: 8000 }
    ]
  }
};

export default function CableScreen({ route, navigation }: any) {
  const { userId } = route?.params || {};
  const [provider, setProvider] = useState('dstv');
  const [smartCard, setSmartCard] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  const [activeTab, setActiveTab] = useState('Hot offers');
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [customAmount, setCustomAmount] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);

  // Step 1: Verify SmartCard
  const handleVerify = async (onSuccess?: () => void) => {
    if (smartCard.length < 8) {
      Alert.alert("Error", "Enter a valid smart card number");
      return;
    }

    setLoading(true);
    try {
      const response = await mockApi.post(`/api/cable/verify`, {
        provider,
        iuc: smartCard
      });
      setCustomerName(response.data.customer_name || 'Verified Customer');
      setVerified(true);
      if (onSuccess) onSuccess();
    } catch (error) {
      Alert.alert("Error", "Could not verify card. Check provider/number.");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Intercept Payment with Transaction PIN Check
  const handlePayment = async () => {
    const finalAmount = selectedPlan?.type === 'custom' ? parseFloat(customAmount) : selectedPlan?.amount;
    if (!finalAmount || isNaN(finalAmount)) {
      return Alert.alert('Error', 'Please specify a valid amount');
    }

    setLoading(true);
    try {
      // 1. Check if user has configured a transaction PIN
      const pinStatusRes: any = await mockApi.post('/api/check-user-pin', { user_id: userId });
      const hasPin = pinStatusRes?.data?.has_pin ?? pinStatusRes?.has_pin ?? true;

      if (!hasPin) {
        setLoading(false);
        setShowConfirm(false);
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

      // 2. Package action payload correctly matching backend expectation and navigate to PIN verification screen
      const actionPayload = {
        endpoint: '/api/cable',
        data: {
          user_id: userId,
          provider,
          smart_card: smartCard,
          plan: selectedPlan?.id,
          amount: finalAmount
        }
      };

      setLoading(false);
      setShowConfirm(false);
      navigation.navigate('PinVerification', {
        actionPayload,
        onSuccessRoute: 'HomeMain'
      });
    } catch (error: any) {
      setLoading(false);
      // Fallback: Proceed directly to PIN verification if check-user-pin check fails
      const actionPayload = {
        endpoint: '/api/cable',
        data: {
          user_id: userId,
          provider,
          smart_card: smartCard,
          plan: selectedPlan?.id,
          amount: finalAmount
        }
      };
      setShowConfirm(false);
      navigation.navigate('PinVerification', {
        actionPayload,
        onSuccessRoute: 'HomeMain'
      });
    }
  };

  const handlePlanSelect = (plan: any) => {
    setSelectedPlan(plan);
    if (!verified) {
      handleVerify(() => setShowConfirm(true));
    } else {
      setShowConfirm(true);
    }
  };

  const currentPlans = CABLE_CATALOG[provider]?.[activeTab] || [];

  const renderGridWithSpacers = (items: any[]) => {
    const remainder = items.length % 2;
    const spacersCount = remainder === 0 ? 0 : 2 - remainder;

    return (
      <View style={styles.grid}>
        {items.map((p: any) => {
          const isSelected = selectedPlan?.id === p.id;
          const isCustom = p.type === 'custom';

          return (
            <TouchableOpacity
              key={p.id}
              style={[styles.card, isSelected && styles.selectedCard]}
              onPress={() => handlePlanSelect(p)}
            >
              <Text style={styles.cardTitle}>{p.name}</Text>
              {isCustom ? (
                <View style={styles.customRow}>
                  <Text style={styles.customPlaceholder}>Enter amount</Text>
                  <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
                </View>
              ) : (
                <>
                  {p.duration && (
                    <View style={styles.badgeContainer}>
                      <Text style={styles.badgeText}>{p.duration}</Text>
                    </View>
                  )}
                  <Text style={styles.cardAmount}>₦{p.amount.toLocaleString()}</Text>
                </>
              )}
            </TouchableOpacity>
          );
        })}
        {Array.from({ length: spacersCount }).map((_, index) => (
          <View key={`spacer-${index}`} style={styles.emptyCardSpacer} />
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>TV</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('History', { userId })}>
          <Text style={styles.historyText}>History</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Provider Switcher Bar */}
        <View style={styles.providerContainer}>
          {CABLE_PROVIDERS.map((p) => {
            const isSelected = provider === p.id;
            return (
              <TouchableOpacity
                key={p.id}
                style={[styles.providerTab, isSelected && styles.selectedProviderTab]}
                onPress={() => {
                  setProvider(p.id);
                  setSelectedPlan(null);
                }}
              >
                <View style={[styles.providerDot, { backgroundColor: p.color }]} />
                <Text style={[styles.providerTabText, isSelected && styles.selectedProviderTabText]}>{p.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Promo Banner / Tagline */}
        <View style={styles.banner}>
          <Text style={styles.bannerText}>
            Share the joy this season with {provider.toUpperCase()} - your home of drama series and football!
          </Text>
        </View>

        {/* Smartcard Input Card */}
        <View style={styles.inputCard}>
          <View style={styles.inputHeaderRow}>
            <Text style={styles.inputLabel}>Smartcard Number</Text>
            <TouchableOpacity>
              <Text style={styles.beneficiaryText}>Beneficiaries &gt;</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Enter Your Smartcard Number"
              placeholderTextColor="#94A3B8"
              keyboardType="numeric"
              value={smartCard}
              onChangeText={(val) => {
                setSmartCard(val);
                setVerified(false);
                setCustomerName('');
              }}
              maxLength={12}
            />
            {verified && <Ionicons name="checkmark-circle" size={22} color="#00A651" />}
          </View>

          {verified ? (
            <View style={styles.verifiedRow}>
              <Ionicons name="person-circle-outline" size={18} color="#00A651" />
              <Text style={styles.verifiedText}>Customer: {customerName}</Text>
            </View>
          ) : (
            smartCard.length >= 8 && (
              <TouchableOpacity style={styles.quickVerifyBtn} onPress={() => handleVerify()} disabled={loading}>
                {loading ? <ActivityIndicator size="small" color="#00A651" /> : <Text style={styles.quickVerifyText}>Verify Smartcard</Text>}
              </TouchableOpacity>
            )
          )}
        </View>

        {/* Catalog Categories Switcher (Hot offers / Premium) */}
        <View style={styles.tabBar}>
          {['Hot offers', 'Premium'].map((tab) => {
            const isActive = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                style={styles.tabItem}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, isActive && styles.activeTabText]}>{tab}</Text>
                {isActive && <View style={styles.activeIndicator} />}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Plans Grid */}
        {currentPlans.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No packages available under {activeTab}</Text>
          </View>
        ) : (
          renderGridWithSpacers(currentPlans)
        )}

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Confirmation & Payment Modal */}
      <Modal visible={showConfirm} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowConfirm(false)}>
              <Ionicons name="close" size={24} color="#1E293B" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Complete Subscription</Text>
            <Text style={styles.modalSubtitle}>{provider.toUpperCase()} - {selectedPlan?.name}</Text>

            <View style={styles.modalDetailRow}>
              <Text style={styles.modalLabel}>Smartcard Number</Text>
              <Text style={styles.modalVal}>{smartCard}</Text>
            </View>
            <View style={styles.modalDetailRow}>
              <Text style={styles.modalLabel}>Customer Name</Text>
              <Text style={[styles.modalVal, { color: '#00A651' }]}>{customerName || 'Verified'}</Text>
            </View>
            {selectedPlan?.type === 'custom' ? (
              <View style={{ marginBottom: 20 }}>
                <Text style={[styles.modalLabel, { marginBottom: 6 }]}>Enter Amount (₦)</Text>
                <TextInput
                  style={styles.customAmountInput}
                  placeholder="e.g. 5000"
                  keyboardType="numeric"
                  value={customAmount}
                  onChangeText={setCustomAmount}
                  placeholderTextColor="#94A3B8"
                />
              </View>
            ) : (
              <View style={styles.modalDetailRow}>
                <Text style={styles.modalLabel}>Amount</Text>
                <Text style={[styles.modalVal, { fontSize: 18, color: '#0D9488' }]}>₦{selectedPlan?.amount?.toLocaleString()}</Text>
              </View>
            )}

            <TouchableOpacity style={styles.confirmBtn} onPress={handlePayment} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Pay Now</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: 15, alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  backBtn: { marginRight: 12 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#1E293B' },
  historyText: { fontSize: 15, fontWeight: '600', color: '#00A651' },
  scroll: { padding: 16 },
  providerContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  providerTab: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 12, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, backgroundColor: '#FFFFFF', width: '31%', justifyContent: 'center' },
  selectedProviderTab: { backgroundColor: '#F0FDF4', borderColor: '#00A651' },
  providerDot: { width: 8, height: 8, borderRadius: 4, marginRight: 6 },
  providerTabText: { fontSize: 13, fontWeight: '600', color: '#1E293B' },
  selectedProviderTabText: { color: '#00A651' },
  banner: { backgroundColor: '#E6F4EA', padding: 12, borderRadius: 10, marginBottom: 16 },
  bannerText: { color: '#0D652D', fontSize: 13, fontWeight: '500', lineHeight: 18 },
  inputCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 16, marginBottom: 20, borderWidth: 1, borderColor: '#E2E8F0' },
  inputHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  inputLabel: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  beneficiaryText: { fontSize: 13, fontWeight: '600', color: '#00A651' },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, paddingHorizontal: 12, height: 48 },
  input: { flex: 1, fontSize: 15, color: '#1E293B' },
  verifiedRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  verifiedText: { marginLeft: 6, fontSize: 13, fontWeight: '600', color: '#00A651' },
  quickVerifyBtn: { marginTop: 10, alignSelf: 'flex-start' },
  quickVerifyText: { fontSize: 13, fontWeight: '700', color: '#00A651' },
  tabBar: { flexDirection: 'row', marginBottom: 15, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  tabItem: { marginRight: 24, paddingBottom: 8, position: 'relative' },
  tabText: { fontSize: 15, fontWeight: '600', color: '#64748B' },
  activeTabText: { color: '#1E293B', fontWeight: '700' },
  activeIndicator: { position: 'absolute', bottom: -1, left: 0, right: 0, height: 3, backgroundColor: '#00A651', borderRadius: 2 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { width: '48%', backgroundColor: '#FFFFFF', padding: 16, borderRadius: 16, marginBottom: 14, borderWidth: 1, borderColor: '#E2E8F0', justifyContent: 'space-between', minHeight: 90 },
  emptyCardSpacer: { width: '48%', height: 0 },
  selectedCard: { backgroundColor: '#F0FDF4', borderColor: '#00A651' },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 6 },
  badgeContainer: { alignSelf: 'flex-start', backgroundColor: '#FEF3C7', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginBottom: 8 },
  badgeText: { fontSize: 10, fontWeight: '700', color: '#D97706' },
  cardAmount: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
  customRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 },
  customPlaceholder: { fontSize: 13, color: '#94A3B8' },
  emptyContainer: { padding: 40, alignItems: 'center' },
  emptyText: { color: '#94A3B8', fontSize: 14 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFFFFF', padding: 24, borderTopLeftRadius: 24, borderTopRightRadius: 24, width: '100%' },
  closeBtn: { alignSelf: 'flex-end', marginBottom: 10 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#1E293B', marginBottom: 4 },
  modalSubtitle: { fontSize: 14, color: '#64748B', marginBottom: 20 },
  modalDetailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', marginBottom: 15 },
  modalLabel: { fontSize: 14, color: '#64748B', fontWeight: '500' },
  modalVal: { fontSize: 16, color: '#1E293B', fontWeight: '700' },
  customAmountInput: { backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 12, padding: 14, fontSize: 16, color: '#1E293B' },
  confirmBtn: { backgroundColor: '#00A651', padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 }
});
