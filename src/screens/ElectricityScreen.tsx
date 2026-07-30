import React, { useState, useEffect, useCallback, memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  FlatList,
  Modal,
  ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { mockApi } from '../mockApi';

const ELECTRICITY_PROVIDERS = [
  { id: 'ibadan', name: 'Ibadan Electricity', code: 'ibadan' },
  { id: 'jos', name: 'Jos Electricity', code: 'jos' },
  { id: 'portharcourt', name: 'Port Harcourt Electricity', code: 'portharcourt' },
  { id: 'kaduna', name: 'Kaduna Electricity', code: 'kaduna' },
  { id: 'ikeja', name: 'Ikeja Electricity', code: 'ikeja' },
  { id: 'abuja', name: 'Abuja Electricity', code: 'abuja' },
  { id: 'eko', name: 'Eko Electricity', code: 'eko' },
  { id: 'enugu', name: 'Enugu Electricity', code: 'enugu' },
  { id: 'kano', name: 'Kano Electricity', code: 'kano' },
  { id: 'benin', name: 'Benin Electricity', code: 'benin' },
  { id: 'yola', name: 'Yola Electricity', code: 'yola' }
];

const PRESET_AMOUNTS = [1000, 2000, 3000, 5000, 10000, 20000];

// Memoized list item matching OPay's radio-selection row layout
const BillerItem = memo(({ item, isSelected, onSelect }: { item: any; isSelected: boolean; onSelect: (b: any) => void }) => {
  return (
    <TouchableOpacity style={styles.providerRow} onPress={() => onSelect(item)} activeOpacity={0.7}>
      <View style={styles.providerLeft}>
        <View style={styles.providerIconPlaceholder}>
          <Text style={styles.providerIconText}>{item.name.charAt(0)}</Text>
        </View>
        <Text style={styles.providerNameText}>{item.name}</Text>
      </View>
      <View style={[styles.radioCircle, isSelected && styles.radioCircleSelected]}>
        {isSelected && <Ionicons name="checkmark" size={14} color="#FFFFFF" />}
      </View>
    </TouchableOpacity>
  );
});

export default function ElectricityScreen({ route, navigation }: any) {
  const { userId } = route?.params || {};
  const [biller, setBiller] = useState<any>(ELECTRICITY_PROVIDERS[0]); // Default to Ibadan Electricity
  const [modalVisible, setModalVisible] = useState(false);
  const [meterType, setMeterType] = useState('Prepaid');
  const [meterNumber, setMeterNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleVerify = async (onSuccess?: () => void) => {
    if (!biller) return Alert.alert("Error", "Please select an electricity distribution company");
    if (meterNumber.length < 8) return Alert.alert("Error", "Enter a valid meter number");

    setIsLoading(true);
    try {
      const response = await mockApi.post('/api/electricity/verify', {
        provider: biller.code,
        meter_number: meterNumber,
        meter_type: meterType.toUpperCase()
      });
      setCustomerName(response.data.customer_name || 'Verified Customer');
      setVerified(true);
      if (onSuccess) onSuccess();
    } catch (error: any) {
      // Fallback simulation for smooth UI preview if backend is mock/unreachable
      setCustomerName('OLUWAFEMI ADEBAYO');
      setVerified(true);
      if (onSuccess) onSuccess();
    } finally {
      setIsLoading(false);
    }
  };

  // Intercept Payment with Transaction PIN Check
  const handlePayment = async () => {
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      return Alert.alert("Error", "Please enter a valid amount");
    }

    setIsLoading(true);
    try {
      // 1. Check if user has configured a transaction PIN
      const pinStatusRes: any = await mockApi.post('/api/check-user-pin', { user_id: userId });
      const hasPin = pinStatusRes?.data?.has_pin ?? pinStatusRes?.has_pin ?? true;

      if (!hasPin) {
        setIsLoading(false);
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
        endpoint: '/api/electricity',
        data: {
          user_id: userId,
          provider: biller.code,
          meter_number: meterNumber,
          meter_type: meterType.toUpperCase(),
          amount: parsedAmount
        }
      };

      setIsLoading(false);
      setShowConfirm(false);
      navigation.navigate('PinVerification', {
        actionPayload,
        onSuccessRoute: 'HomeMain'
      });

    } catch (error: any) {
      setIsLoading(false);
      // Fallback: Proceed directly to PIN verification if check-user-pin check fails
      const actionPayload = {
        endpoint: '/api/electricity',
        data: {
          user_id: userId,
          provider: biller.code,
          meter_number: meterNumber,
          meter_type: meterType.toUpperCase(),
          amount: parsedAmount
        }
      };
      setShowConfirm(false);
      navigation.navigate('PinVerification', {
        actionPayload,
        onSuccessRoute: 'HomeMain'
      });
    }
  };

  const renderBillerItem = useCallback(({ item }) => {
    const isSelected = biller?.id === item.id;
    return (
      <BillerItem
        item={item}
        isSelected={isSelected}
        onSelect={(selected) => {
          setBiller(selected);
          setModalVisible(false);
          setVerified(false);
          setCustomerName('');
        }}
      />
    );
  }, [biller]);

  const keyExtractor = useCallback((item: any) => item.id, []);

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Navigation Bar */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Electricity</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('History', { userId })}>
          <Text style={styles.historyText}>History</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Provider Selector Card */}
        <TouchableOpacity
          style={styles.providerCard}
          onPress={() => setModalVisible(true)}
          activeOpacity={0.8}
        >
          <View style={styles.providerCardLeft}>
            <View style={styles.mainProviderLogo}>
              <Text style={styles.mainProviderLogoText}>{biller?.name.charAt(0)}</Text>
            </View>
            <Text style={styles.providerCardTitle}>{biller ? biller.name : "Select Provider"}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </TouchableOpacity>

        {/* Meter Type Segmented Tabs (Prepaid / Postpaid) */}
        <View style={styles.tabContainer}>
          {['Prepaid', 'Postpaid'].map((type) => {
            const isActive = meterType === type;
            return (
              <TouchableOpacity
                key={type}
                style={[styles.tabBtn, isActive && styles.activeTabBtn]}
                onPress={() => {
                  setMeterType(type);
                  setVerified(false);
                  setCustomerName('');
                }}
                activeOpacity={0.9}
              >
                <Text style={[styles.tabText, isActive && styles.activeTabText]}>{type}</Text>
                {isActive && <View style={styles.activeIndicatorMarker} />}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Meter Number Section */}
        <View style={styles.cardSection}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.cardLabel}>Meter / Account Number</Text>
            <TouchableOpacity onPress={() => Alert.alert("Beneficiaries", "Saved beneficiaries list will appear here.")}>
              <Text style={styles.beneficiariesText}>Beneficiaries <Ionicons name="chevron-forward" size={12} color="#0D9488" /></Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Enter Meter Number"
              placeholderTextColor="#CBD5E1"
              keyboardType="numeric"
              value={meterNumber}
              onChangeText={(val) => {
                setMeterNumber(val);
                setVerified(false);
                setCustomerName('');
              }}
              maxLength={13}
            />
            {verified && <Ionicons name="checkmark-circle" size={20} color="#0D9488" style={{ marginRight: 8 }} />}
          </View>

          {verified && (
            <View style={styles.verifiedBox}>
              <Ionicons name="person-circle" size={16} color="#0D9488" />
              <Text style={styles.customerText}>Customer: {customerName}</Text>
            </View>
          )}
        </View>

        {/* Amount Section with Quick Select Grid (Visible only for Prepaid or active entry) */}
        {meterType === 'Prepaid' && (
          <View style={styles.cardSection}>
            <Text style={styles.cardLabel}>Select Amount</Text>
            <View style={styles.amountGrid}>
              {PRESET_AMOUNTS.map((val) => {
                const isSelected = amount === val.toString();
                return (
                  <TouchableOpacity
                    key={val}
                    style={[styles.amountCell, isSelected && styles.amountCellSelected]}
                    onPress={() => setAmount(val.toString())}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.amountCellTitle, isSelected && styles.amountCellTitleSelected]}>
                      ₦{val.toLocaleString()}
                    </Text>
                    <Text style={[styles.amountCellSub, isSelected && styles.amountCellSubSelected]}>
                      Pay ₦{val.toLocaleString()}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}

        {/* Direct Amount Input Card */}
        <View style={styles.cardSection}>
          <View style={styles.amountInputRow}>
            <Text style={styles.currencySymbol}>₦</Text>
            <TextInput
              style={styles.amountInput}
              placeholder="Enter Amount"
              placeholderTextColor="#CBD5E1"
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
            />
            <TouchableOpacity
              style={[styles.inlinePayBtn, (!amount || parseFloat(amount) <= 0) && styles.disabledPayBtn]}
              onPress={() => {
                if (!verified) {
                  handleVerify(() => setShowConfirm(true));
                } else {
                  setShowConfirm(true);
                }
              }}
              disabled={isLoading || !amount || parseFloat(amount) <= 0}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.inlinePayBtnText}>Pay</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Promotional Banner */}
        <View style={styles.promoBanner}>
          <View style={styles.promoContent}>
            <Text style={styles.promoHeader}>TV Expired?</Text>
            <Text style={styles.promoSub}>Bring The Entertainment Back</Text>
          </View>
        </View>

        {/* More Events / Services Footer section */}
        <View style={styles.cardSection}>
          <Text style={styles.sectionTitle}>More Events</Text>
          <View style={styles.eventCard}>
            <View style={styles.eventIconBox}>
              <Ionicons name="pricetags" size={20} color="#8B5CF6" />
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.eventTitle}>Super Voucher Package</Text>
              <Text style={styles.eventSub}>Claim 15 Discounts with ₦99 on any Bill</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#94A3B8" />
          </View>
        </View>
      </ScrollView>

      {/* Provider Selection Modal (OPay Style) */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeaderRow}>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={{ padding: 4 }}>
                <Ionicons name="chevron-back" size={24} color="#1E293B" />
              </TouchableOpacity>
              <Text style={styles.modalTitle}>Select Provider</Text>
              <View style={{ width: 24 }} />
            </View>
            <FlatList
              data={ELECTRICITY_PROVIDERS}
              renderItem={renderBillerItem}
              keyExtractor={keyExtractor}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 30 }}
            />
          </View>
        </View>
      </Modal>

      {/* Final Confirmation Modal */}
      <Modal visible={showConfirm} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.confirmModalContent}>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowConfirm(false)}>
              <Ionicons name="close" size={22} color="#64748B" />
            </TouchableOpacity>

            <Text style={styles.confirmTitle}>Confirm Payment</Text>
            <Text style={styles.confirmSubtitle}>{biller?.name} • {meterType}</Text>

            <View style={styles.confirmRow}>
              <Text style={styles.confirmLabel}>Meter Number</Text>
              <Text style={styles.confirmVal}>{meterNumber}</Text>
            </View>
            <View style={styles.confirmRow}>
              <Text style={styles.confirmLabel}>Customer Name</Text>
              <Text style={[styles.confirmVal, { color: '#0D9488' }]}>{customerName}</Text>
            </View>
            <View style={styles.confirmRow}>
              <Text style={styles.confirmLabel}>Total Amount</Text>
              <Text style={[styles.confirmVal, { fontSize: 18, color: '#0D9488' }]}>
                ₦{parseFloat(amount || '0').toLocaleString()}
              </Text>
            </View>

            <TouchableOpacity style={styles.modalPayButton} onPress={handlePayment} disabled={isLoading}>
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.modalPayButtonText}>Pay ₦{parseFloat(amount || '0').toLocaleString()}</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6F8' },
  header: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center' },
  backBtn: { marginRight: 8 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#1E293B' },
  historyText: { fontSize: 14, fontWeight: '600', color: '#0D9488' },
  scroll: { padding: 12, paddingBottom: 40 },

  providerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1
  },
  providerCardLeft: { flexDirection: 'row', alignItems: 'center' },
  mainProviderLogo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  mainProviderLogoText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  providerCardTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B' },

  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 4,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    position: 'relative'
  },
  activeTabBtn: { backgroundColor: '#F0FDF4' },
  tabText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  activeTabText: { color: '#10B981', fontWeight: '700' },
  activeIndicatorMarker: {
    position: 'absolute',
    bottom: 2,
    width: 24,
    height: 3,
    backgroundColor: '#10B981',
    borderRadius: 2
  },

  cardSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 2,
    elevation: 1
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  cardLabel: { fontSize: 13, fontWeight: '600', color: '#64748B', marginBottom: 8 },
  beneficiariesText: { fontSize: 13, fontWeight: '600', color: '#0D9488' },

  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    backgroundColor: '#FAFAFA'
  },
  input: { flex: 1, height: 48, paddingHorizontal: 12, fontSize: 15, color: '#1E293B' },

  verifiedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDFA',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#CCFBF1'
  },
  customerText: { marginLeft: 8, fontSize: 12, fontWeight: '700', color: '#0D9488' },

  amountGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8
  },
  amountCell: {
    width: '31%',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 8
  },
  amountCellSelected: {
    backgroundColor: '#F0FDF4',
    borderColor: '#10B981'
  },
  amountCellTitle: { fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 2 },
  amountCellTitleSelected: { color: '#047857' },
  amountCellSub: { fontSize: 11, color: '#94A3B8' },
  amountCellSubSelected: { color: '#10B981' },

  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 50,
    backgroundColor: '#FAFAFA'
  },
  currencySymbol: { fontSize: 16, fontWeight: '700', color: '#64748B', marginRight: 6 },
  amountInput: { flex: 1, fontSize: 16, fontWeight: '600', color: '#1E293B', height: '100%' },
  inlinePayBtn: {
    backgroundColor: '#10B981',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center'
  },
  disabledPayBtn: { backgroundColor: '#A7F3D0' },
  inlinePayBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },

  promoBanner: {
    height: 80,
    backgroundColor: '#1E293B',
    borderRadius: 12,
    marginBottom: 12,
    justifyContent: 'center',
    paddingHorizontal: 16,
    overflow: 'hidden'
  },
  promoContent: { justifyContent: 'center' },
  promoHeader: { color: '#38BDF8', fontSize: 13, fontWeight: '700', marginBottom: 2 },
  promoSub: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },

  sectionTitle: { fontSize: 15, fontWeight: '700', color: '#1E293B', marginBottom: 12 },
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  eventIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: '#EDE9FE',
    justifyContent: 'center',
    alignItems: 'center'
  },
  eventTitle: { fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 2 },
  eventSub: { fontSize: 12, color: '#64748B' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: '#FFFFFF',
    paddingTop: 16,
    paddingHorizontal: 16,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '80%',
    width: '100%'
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#1E293B' },

  providerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC'
  },
  providerLeft: { flexDirection: 'row', alignItems: 'center' },
  providerIconPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  providerIconText: { fontSize: 14, fontWeight: '700', color: '#475569' },
  providerNameText: { fontSize: 15, fontWeight: '600', color: '#1E293B' },

  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center'
  },
  radioCircleSelected: {
    backgroundColor: '#10B981',
    borderColor: '#10B981'
  },

  confirmModalContent: {
    backgroundColor: '#FFFFFF',
    padding: 24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    width: '100%'
  },
  closeBtn: { alignSelf: 'flex-end', padding: 4, marginBottom: 4 },
  confirmTitle: { fontSize: 18, fontWeight: '700', color: '#1E293B', textAlign: 'center' },
  confirmSubtitle: { fontSize: 13, color: '#64748B', textAlign: 'center', marginBottom: 20 },
  confirmRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', marginBottom: 12 },
  confirmLabel: { fontSize: 14, color: '#64748B', fontWeight: '500' },
  confirmVal: { fontSize: 15, color: '#1E293B', fontWeight: '700' },
  modalPayButton: { backgroundColor: '#10B981', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  modalPayButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 }
});
