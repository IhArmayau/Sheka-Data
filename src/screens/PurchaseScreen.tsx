import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView, Modal, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { mockApi } from '../mockApi';

const NETWORKS = [
  { id: 1, name: 'MTN', logo: require('../../assets/images/mtn.png') },
  { id: 4, name: 'Airtel', logo: require('../../assets/images/airtel.png') },
  { id: 2, name: 'GLO', logo: require('../../assets/images/glo.png') },
  { id: 3, name: '9MOBILE', logo: require('../../assets/images/9mobile.png') }
];

export default function PurchaseScreen({ navigation, route }: any) {
  const [phone, setPhone] = useState('');
  const [network, setNetwork] = useState({ name: 'MTN', id: 1, logo: require('../../assets/images/mtn.png') });
  const [dataType, setDataType] = useState('SME');
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [planCatalog, setPlanCatalog] = useState<any>({});
  const [fetchingPlans, setFetchingPlans] = useState(false);

  const userId = route?.params?.userId || '';

  // Fetch dynamic plans from your Flask backend (/api/plans)
  useEffect(() => {
    const fetchPlans = async () => {
      setFetchingPlans(true);
      try {
        const response: any = await mockApi.get('/api/plans');
        if (response && response.status === 'success' && Array.isArray(response.plans)) {
          const catalog: any = {
            'MTN': { 'SME': { promo: [], standard: [] }, 'Gifting': [], 'Corporate': [] },
            'GLO': { 'SME': { promo: [], standard: [] }, 'Gifting': [], 'Corporate': [] },
            'Airtel': { 'SME': { promo: [], standard: [] }, 'Gifting': [], 'Corporate': [] },
            '9MOBILE': { 'SME': { promo: [], standard: [] }, 'Gifting': [], 'Corporate': [] }
          };

          response.plans.forEach((p: any) => {
            let netKey = 'MTN';
            const netVal = String(p.network).toLowerCase();
            
            if (netVal.includes('glo') || netVal === '2') netKey = 'GLO';
            else if (netVal.includes('9mobile') || netVal.includes('9m') || netVal === '3') netKey = '9MOBILE';
            else if (netVal.includes('airtel') || netVal === '4') netKey = 'Airtel';
            else if (netVal.includes('mtn') || netVal === '1') netKey = 'MTN';

            let catType = 'SME';
            const planNameLower = String(p.cap).toLowerCase();
            if (planNameLower.includes('gift')) catType = 'Gifting';
            else if (planNameLower.includes('corp')) catType = 'Corporate';

            const planObj = {
              id: p.id,
              cap: p.cap,
              amount: p.amount,
              raw_amount: p.raw_amount
            };

            if (catType === 'SME') {
              if (planNameLower.includes('promo') || planNameLower.includes('hot')) {
                catalog[netKey]['SME'].promo.push(planObj);
              } else {
                catalog[netKey]['SME'].standard.push(planObj);
              }
            } else {
              if (!Array.isArray(catalog[netKey][catType])) {
                catalog[netKey][catType] = [];
              }
              catalog[netKey][catType].push(planObj);
            }
          });

          setPlanCatalog(catalog);
        }
      } catch (error) {
        console.log("Failed to fetch dynamic plans, falling back to empty catalog", error);
      } finally {
        setFetchingPlans(false);
      }
    };

    fetchPlans();
  }, []);

  const handlePurchaseClick = async () => {
    if (phone.length < 11) return Alert.alert('Invalid', 'Enter valid 11-digit number');
    if (!selectedPlan || !selectedPlan.id) return Alert.alert('Error', 'Please select a valid plan');

    const actionPayload = {
      endpoint: '/api/purchase',
      data: {
        user_id: userId,
        network: network.id,
        phone: phone,
        plan_code: selectedPlan.id,
        amount: selectedPlan.raw_amount || parseFloat(selectedPlan.amount.replace('₦', '').replace(/,/g, '')),
        provider: 'sme',
        pin: ''
      }
    };

    setLoading(true);
    try {
      const response: any = await mockApi.get(`/api/check-user-pin?user_id=${userId}`);
      const hasPin = response?.has_pin ?? true;

      setShowConfirm(false);
      if (!hasPin) {
        Alert.alert(
          "Set Transaction PIN",
          "You need to create a 4-digit transaction PIN before making your first purchase.",
          [
            { text: "Cancel", style: "cancel" },
            {
              text: "Create PIN",
              onPress: () => navigation.navigate('CreatePin', { userId })
            }
          ]
        );
      } else {
        navigation.navigate('PinVerification', {
          actionPayload,
          onSuccessRoute: 'HomeMain'
        });
      }
    } catch (error) {
      setShowConfirm(false);
      navigation.navigate('PinVerification', {
        actionPayload,
        onSuccessRoute: 'HomeMain'
      });
    } finally {
      setLoading(false);
    }
  };

  const currentCategoryData = planCatalog[network.name]?.[dataType];
  const isSmeCategorized = dataType === 'SME' && currentCategoryData && !Array.isArray(currentCategoryData);
  const currentPlans = !isSmeCategorized ? (currentCategoryData || []) : [];

  const renderGridWithSpacers = (items: any[]) => {
    const remainder = items.length % 3;
    const spacersCount = remainder === 0 ? 0 : 3 - remainder;

    return (
      <View style={styles.grid}>
        {items.map((p: any) => (
          <TouchableOpacity
            key={p.id}
            style={[styles.card, selectedPlan?.id === p.id && styles.selectedCard, p.isPromo && { borderColor: '#FECDD3', backgroundColor: '#FFF1F2' }]}
            onPress={() => { setSelectedPlan(p); setShowConfirm(true); }}
          >
            <Text style={styles.cardCap}>{p.cap.split(' ')[0]}</Text>
            <Text style={[styles.cardSubCap, p.isPromo && { color: '#E11D48', fontWeight: '700' }]}>{p.cap.split(' ').slice(1).join(' ')}</Text>
            <Text style={styles.cardAmount}>{p.amount}</Text>
            <Text style={[styles.cashbackBadge, p.isPromo && { color: '#E11D48', backgroundColor: '#FFE4E6' }]}>
              {p.isPromo ? 'Hot Deal' : '₦5 Cashback'}
            </Text>
          </TouchableOpacity>
        ))}
        {Array.from({ length: spacersCount }).map((_, index) => (
          <View key={`spacer-${index}`} style={styles.emptyCardSpacer} />
        ))}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Mobile Data</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('History', { userId })}>
          <Text style={styles.historyText}>History</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.networkContainer}>
          {NETWORKS.map((n) => (
            <TouchableOpacity
              key={n.id}
              style={[styles.netBtn, network.id === n.id && styles.selectedNet]}
              onPress={() => { setNetwork(n); setDataType('SME'); }}
            >
              <Image
                source={n.logo}
                style={styles.netLogo}
                resizeMode="contain"
              />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.inputWrapper}>
          <Ionicons name="call-outline" size={20} color="#64748B" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="Enter phone number"
            placeholderTextColor="#94A3B8"
            keyboardType="numeric"
            value={phone}
            onChangeText={setPhone}
            maxLength={11}
          />
          <Ionicons name="person-outline" size={20} color="#0D9488" />
        </View>

        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionLabel}>Data Plans</Text>
        </View>

        <View style={styles.typeBar}>
          {['SME', 'Gifting', 'Corporate'].map((type) => (
            <TouchableOpacity
              key={type}
              style={[styles.typeTab, dataType === type && styles.activeTab]}
              onPress={() => setDataType(type)}
            >
              <Text style={[styles.typeTabText, dataType === type && styles.activeTabText]}>{type}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {fetchingPlans ? (
          <View style={styles.emptyContainer}>
            <ActivityIndicator size="large" color="#0D9488" />
            <Text style={[styles.emptyText, { marginTop: 10 }]}>Loading live plans...</Text>
          </View>
        ) : isSmeCategorized ? (
          <View>
            {currentCategoryData.promo && currentCategoryData.promo.length > 0 && (
              <View style={{ marginBottom: 15 }}>
                <Text style={[styles.subSectionTitle, { color: '#E11D48' }]}> 🔥 Hot Deals & Promo</Text>
                {renderGridWithSpacers(currentCategoryData.promo.map((p: any) => ({ ...p, isPromo: true })))}
              </View>
            )}

            {currentCategoryData.standard && currentCategoryData.standard.length > 0 && (
              <View>
                <Text style={styles.subSectionTitle}>Standard Plans</Text>
                {renderGridWithSpacers(currentCategoryData.standard)}
              </View>
            )}

            {(!currentCategoryData.promo?.length && !currentCategoryData.standard?.length) && (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No plans available for {dataType}</Text>
              </View>
            )}
          </View>
        ) : currentPlans.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No plans available for {dataType}</Text>
          </View>
        ) : (
          renderGridWithSpacers(currentPlans)
        )}
        <View style={{ height: 40 }} />
      </ScrollView>

      <Modal visible={showConfirm} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowConfirm(false)}>
              <Ionicons name="close" size={24} color="#1E293B" />
            </TouchableOpacity>

            <Text style={styles.modalTitle}>Confirm Order</Text>
            <Text style={styles.modalSubtitle}>{network.name} - {selectedPlan?.cap}</Text>

            <View style={styles.modalDetailRow}>
              <Text style={styles.modalLabel}>Phone Number</Text>
              <Text style={styles.modalVal}>{phone || 'Not provided'}</Text>
            </View>
            <View style={styles.modalDetailRow}>
              <Text style={styles.modalLabel}>Total Amount</Text>
              <Text style={[styles.modalVal, { color: '#0D9488', fontSize: 18 }]}>{selectedPlan?.amount}</Text>
            </View>

            <TouchableOpacity style={styles.confirmBtn} onPress={handlePurchaseClick} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Pay {selectedPlan?.amount}</Text>}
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
  historyText: { fontSize: 15, fontWeight: '600', color: '#0D9488' },
  scroll: { padding: 20 },
  networkContainer: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  netBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 8, borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 24, backgroundColor: '#FFFFFF', width: '23%', justifyContent: 'center', height: 48, overflow: 'hidden' },
  selectedNet: { backgroundColor: '#F0FDFA', borderColor: '#0D9488' },
  netLogo: { width: '100%', height: '100%', borderRadius: 20 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 16, paddingHorizontal: 16, paddingVertical: 4, marginBottom: 16 },
  inputIcon: { marginRight: 12 },
  input: { flex: 1, height: 50, fontSize: 16, color: '#1E293B' },
  sectionHeaderRow: { marginBottom: 10 },
  sectionLabel: { fontSize: 16, fontWeight: '700', color: '#1E293B' },
  subSectionTitle: { fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 10 },
  typeBar: { flexDirection: 'row', backgroundColor: '#E2E8F0', borderRadius: 12, padding: 4, marginBottom: 20 },
  typeTab: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  activeTab: { backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2, elevation: 2 },
  typeTabText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  activeTabText: { color: '#0D9488', fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { width: '31%', backgroundColor: '#FFFFFF', padding: 12, borderRadius: 16, marginBottom: 14, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'center' },
  emptyCardSpacer: { width: '31%', height: 0, marginBottom: 0 },
  selectedCard: { backgroundColor: '#F0FDFA', borderColor: '#0D9488' },
  cardCap: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 2 },
  cardSubCap: { fontSize: 11, color: '#64748B', marginBottom: 8, textAlign: 'center' },
  cardAmount: { fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 6 },
  cashbackBadge: { fontSize: 9, fontWeight: '600', color: '#0D9488', backgroundColor: '#E0F2F1', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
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
  confirmBtn: { backgroundColor: '#0D9488', padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 }
});
