import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Modal,
  FlatList,
  ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { mockApi } from '../mockApi';

const EXAM_PROVIDERS = [
  { id: 'JAMB', name: 'JAMB', code: 'jamb' },
  { id: 'WAEC', name: 'WAEC', code: 'waec' },
  { id: 'NECO', name: 'NECO', code: 'neco' },
];

const SERVICE_TYPES: Record<string, string[]> = {
  JAMB: ['UTME Registration', 'Direct Entry (DE)', 'Change of Course/Institution'],
  WAEC: ['Result checker PIN'],
  NECO: ['Result checker PIN', 'Registration PIN'],
};

const AMOUNTS: Record<string, string> = {
  JAMB: '₦4,700.00',
  WAEC: '₦5,350.00',
  NECO: '₦2,500.00',
};

const NETWORK_OPERATORS = ['MTN', 'Airtel', 'Glo', '9mobile'];

export default function ExamPinsScreen({ route, navigation }: any) {
  const { userId } = route?.params || {};
  const [selectedExam, setSelectedExam] = useState(EXAM_PROVIDERS[0].id);
  const [serviceType, setServiceType] = useState(SERVICE_TYPES['JAMB'][0]);
  const [profileCode, setProfileCode] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [networkOperator, setNetworkOperator] = useState('MTN');

  const [serviceModalVisible, setServiceModalVisible] = useState(false);
  const [networkModalVisible, setNetworkModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [customerDetails, setCustomerDetails] = useState<any>(null);

  const handleExamSwitch = (examId: string) => {
    setSelectedExam(examId);
    setServiceType(SERVICE_TYPES[examId][0]);
    setProfileCode('');
    setPhoneNumber('');
  };

  const handleGetDetailsOrPay = async (onSuccess?: () => void) => {
    if (selectedExam === 'JAMB') {
      if (!profileCode || profileCode.length < 5) {
        return Alert.alert("Error", "Please enter a valid candidate profile/confirmation code");
      }
    }
    if (!phoneNumber || phoneNumber.length < 10) {
      return Alert.alert("Error", "Please enter a valid registered phone number");
    }

    setIsLoading(true);
    try {
      // Simulating API verification/fetch
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setCustomerDetails({
        name: selectedExam === 'JAMB' ? 'UMAR ABDULLAHI' : 'TEST CANDIDATE',
        fee: AMOUNTS[selectedExam]
      });
      if (onSuccess) onSuccess();
    } catch (error: any) {
      Alert.alert("Error", "Could not verify details. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Intercept Final Purchase with Transaction PIN Check and correct API payload formatting
  const handleFinalPurchase = async () => {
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

      // 2. Package action payload aligning precisely with smeapi.com.ng/api/exam requirements
      const actionPayload = {
        endpoint: '/api/exam',
        data: {
          user_id: userId,
          provider: selectedExam.toLowerCase(),
          quantity: 1,
          ref: `EXAM-${Date.now()}`,
          service_type: serviceType,
          profile_code: profileCode,
          phone_number: phoneNumber,
          network: networkOperator,
          amount: AMOUNTS[selectedExam]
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
        endpoint: '/api/exam',
        data: {
          user_id: userId,
          provider: selectedExam.toLowerCase(),
          quantity: 1,
          ref: `EXAM-${Date.now()}`,
          service_type: serviceType,
          profile_code: profileCode,
          phone_number: phoneNumber,
          network: networkOperator,
          amount: AMOUNTS[selectedExam]
        }
      };
      setShowConfirm(false);
      navigation.navigate('PinVerification', {
        actionPayload,
        onSuccessRoute: 'HomeMain'
      });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Top Header */}
      <View style={styles.headerRow}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color="#0F172A" />
          </TouchableOpacity>
          <Text style={styles.header}>{selectedExam}</Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('History', { userId })}>
          <Text style={styles.historyText}>History</Text>
        </TouchableOpacity>
      </View>

      {/* Exam Provider Selector Grid */}
      <View style={styles.grid}>
        {EXAM_PROVIDERS.map((exam) => {
          const isActive = selectedExam === exam.id;
          return (
            <TouchableOpacity
              key={exam.id}
              style={[styles.examCard, isActive && styles.activeCard]}
              onPress={() => handleExamSwitch(exam.id)}
              activeOpacity={0.8}
            >
              <Text style={[styles.examText, isActive && styles.activeExamText]}>{exam.name}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Service Type Selection */}
        <Text style={styles.label}>Service type</Text>
        <TouchableOpacity
          style={styles.dropdownField}
          onPress={() => setServiceModalVisible(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.dropdownText}>{serviceType}</Text>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </TouchableOpacity>

        {/* Amount Display */}
        <Text style={styles.label}>Amount</Text>
        <View style={styles.readOnlyInput}>
          <Text style={styles.amountText}>{AMOUNTS[selectedExam]}</Text>
        </View>

        {/* Conditional Field: Profile Code for JAMB */}
        {selectedExam === 'JAMB' && (
          <>
            <Text style={styles.label}>Profile code</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter candidate's confirmation code"
              placeholderTextColor="#CBD5E1"
              value={profileCode}
              onChangeText={setProfileCode}
            />
          </>
        )}

        {/* Phone Number Input */}
        <Text style={styles.label}>Phone number</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter registered phone number"
          placeholderTextColor="#CBD5E1"
          keyboardType="phone-pad"
          value={phoneNumber}
          onChangeText={setPhoneNumber}
        />

        {selectedExam === 'JAMB' && (
          <Text style={styles.helperNote}>
            Note: You can write the word “NIN” then space and add your 11 digit NIN Number and send to 55019 or 66019 in this format (NIN 00123456789)
          </Text>
        )}

        {/* Network Operator Selection */}
        <Text style={styles.label}>Network operator</Text>
        <TouchableOpacity
          style={styles.dropdownField}
          onPress={() => setNetworkModalVisible(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.dropdownText}>{networkOperator}</Text>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </TouchableOpacity>

        {/* Action Button */}
        <TouchableOpacity
          style={styles.button}
          onPress={() => handleGetDetailsOrPay(() => {
            if (selectedExam === 'JAMB') {
              setShowConfirm(true);
            } else {
              setShowConfirm(true);
            }
          })}
          disabled={isLoading}
          activeOpacity={0.85}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              {selectedExam === 'JAMB' ? 'Get details' : 'Proceed to payment'}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Service Type Selection Modal */}
      <Modal visible={serviceModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Select Service type</Text>
              <TouchableOpacity onPress={() => setServiceModalVisible(false)}>
                <Ionicons name="close" size={22} color="#1E293B" />
              </TouchableOpacity>
            </View>
            {SERVICE_TYPES[selectedExam].map((type) => (
              <TouchableOpacity
                key={type}
                style={styles.modalItem}
                onPress={() => {
                  setServiceType(type);
                  setServiceModalVisible(false);
                }}
              >
                <Text style={[styles.modalItemText, serviceType === type && { color: '#059669', fontWeight: '700' }]}>
                  {type}
                </Text>
                {serviceType === type && <Ionicons name="checkmark" size={18} color="#059669" />}
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </Modal>

      {/* Network Operator Selection Modal */}
      <Modal visible={networkModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeaderRow}>
              <Text style={styles.modalTitle}>Select Network operator</Text>
              <TouchableOpacity onPress={() => setNetworkModalVisible(false)}>
                <Ionicons name="close" size={22} color="#1E293B" />
              </TouchableOpacity>
            </View>
            <FlatList
              data={NETWORK_OPERATORS}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => {
                    setNetworkOperator(item);
                    setNetworkModalVisible(false);
                  }}
                >
                  <Text style={[styles.modalItemText, networkOperator === item && { color: '#059669', fontWeight: '700' }]}>
                    {item}
                  </Text>
                  {networkOperator === item && <Ionicons name="checkmark" size={18} color="#059669" />}
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>

      {/* Confirmation Modal */}
      <Modal visible={showConfirm} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={{ alignSelf: 'flex-end', marginBottom: 10 }} onPress={() => setShowConfirm(false)}>
              <Ionicons name="close" size={22} color="#64748B" />
            </TouchableOpacity>

            <Text style={styles.confirmTitle}>Confirm Order</Text>
            <Text style={styles.confirmSubtitle}>{selectedExam} - {serviceType}</Text>

            {customerDetails && (
              <View style={styles.confirmDetailRow}>
                <Text style={styles.confirmLabel}>Candidate Name</Text>
                <Text style={[styles.confirmVal, { color: '#059669' }]}>{customerDetails.name}</Text>
              </View>
            )}
            {profileCode ? (
              <View style={styles.confirmDetailRow}>
                <Text style={styles.confirmLabel}>Profile Code</Text>
                <Text style={styles.confirmVal}>{profileCode}</Text>
              </View>
            ) : null}
            <View style={styles.confirmDetailRow}>
              <Text style={styles.confirmLabel}>Phone Number</Text>
              <Text style={styles.confirmVal}>{phoneNumber} ({networkOperator})</Text>
            </View>
            <View style={styles.confirmDetailRow}>
              <Text style={styles.confirmLabel}>Amount</Text>
              <Text style={[styles.confirmVal, { fontSize: 18, color: '#059669' }]}>{AMOUNTS[selectedExam]}</Text>
            </View>

            <TouchableOpacity
              style={[styles.button, { marginTop: 15 }]}
              onPress={handleFinalPurchase}
              disabled={isLoading}
            >
              {isLoading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.buttonText}>Pay Now</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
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
  backBtn: { marginRight: 10 },
  header: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
  historyText: { fontSize: 15, fontWeight: '600', color: '#059669' },
  grid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#FFFFFF',
    marginBottom: 10
  },
  examCard: {
    width: '31%',
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAFC'
  },
  activeCard: { borderColor: '#059669', backgroundColor: '#ECFDF5' },
  examText: { fontWeight: '600', color: '#64748B', fontSize: 14 },
  activeExamText: { color: '#059669', fontWeight: '700' },
  scrollContent: { padding: 20 },
  label: { fontSize: 13, fontWeight: '600', color: '#64748B', marginBottom: 6, marginTop: 10 },
  dropdownField: {
    backgroundColor: '#F1F5F9',
    padding: 16,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 10
  },
  dropdownText: { fontSize: 15, color: '#0F172A', fontWeight: '600' },
  readOnlyInput: {
    backgroundColor: '#F1F5F9',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 10,
    justifyContent: 'center'
  },
  amountText: { fontSize: 16, fontWeight: '700', color: '#0F172A' },
  input: {
    backgroundColor: '#F1F5F9',
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 10,
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '500'
  },
  helperNote: { fontSize: 11, color: '#D97706', marginBottom: 15, lineHeight: 16, fontWeight: '500' },
  button: { backgroundColor: '#059669', padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 15 },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFFFFF', padding: 20, borderTopLeftRadius: 20, borderTopRightRadius: 20, maxHeight: '70%', width: '100%' },
  modalHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  modalItem: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalItemText: { fontSize: 15, color: '#0F172A', fontWeight: '600' },
  confirmTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A', textAlign: 'center' },
  confirmSubtitle: { fontSize: 13, color: '#64748B', textAlign: 'center', marginBottom: 20 },
  confirmDetailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', marginBottom: 10 },
  confirmLabel: { fontSize: 14, color: '#64748B', fontWeight: '500' },
  confirmVal: { fontSize: 15, color: '#0F172A', fontWeight: '700' }
});
