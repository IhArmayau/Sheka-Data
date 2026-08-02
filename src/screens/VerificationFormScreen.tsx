import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, SafeAreaView, ActivityIndicator, Alert, ScrollView, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { mockApi } from '../mockApi';

export default function VerificationFormScreen({ route, navigation }: any) {
  const { type, title, subtitle, userId } = route.params || {};

  // Standard Lookup State (for NIN, BVN, NIN-Phone, and TIN Verification)
  const [inputValue, setInputValue] = useState('');

  // Slip Design state (for NIN/BVN options)
  const [selectedSlip, setSelectedSlip] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  // TIN Registration States
  const [tinRegType, setTinRegType] = useState('Individual TIN Registration');
  const [showTinRegDropdown, setShowTinRegDropdown] = useState(false);
  const [nin, setNin] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dob, setDob] = useState('');
  const [rcNumber, setRcNumber] = useState('');
  const [cacTypeId, setCacTypeId] = useState('');

  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // Configure Slip Options based on type
  const getSlipConfig = () => {
    switch (type) {
      case 'nin':
        return {
          defaultSlip: 'NIN Regular Slip',
          options: [
            { label: 'NIN Regular Slip', price: '₦250', value: 'regular' },
            { label: 'NIN Standard Slip', price: '₦300', value: 'standard' },
            { label: 'NIN Premium Slip', price: '₦350', value: 'premium' },
          ]
        };
      case 'nin_phone':
        return {
          defaultSlip: 'NIN By Phone Regular Slip',
          options: [
            { label: 'NIN By Phone Regular Slip', price: '₦300', value: 'regular' },
            { label: 'NIN By Phone Standard Slip', price: '₦350', value: 'standard' },
            { label: 'NIN By Phone Premium Slip', price: '₦400', value: 'premium' },
          ]
        };
      case 'bvn':
        return {
          defaultSlip: 'BVN Information Slip',
          options: [
            { label: 'BVN Information Slip', price: '₦200', value: 'regular' },
            { label: 'BVN Standard Slip', price: '₦250', value: 'standard' },
            { label: 'BVN Premium Slip', price: '₦300', value: 'premium' },
          ]
        };
      default:
        return { defaultSlip: '', options: [] };
    }
  };

  const config = getSlipConfig();
  if (!selectedSlip && config.defaultSlip) {
    setSelectedSlip(config.defaultSlip);
  }

  // Dynamic pricing calculation (numeric amount for wallet deduction)
  const getAmount = () => {
    if (type === 'tin_verify') return 160;
    if (type === 'tin_reg') {
      return tinRegType === 'Individual TIN Registration' ? 1000 : 2000;
    }
    const found = config.options.find(opt => opt.label === selectedSlip);
    return found ? Number(found.price.replace('₦', '').replace(',', '')) : 0;
  };

  // Dynamic pricing calculation (formatted string for UI display)
  const getAmountDisplay = () => {
    if (type === 'tin_verify') return '₦160.00';
    if (type === 'tin_reg') {
      return tinRegType === 'Individual TIN Registration' ? '₦1,000.00' : '₦2,000.00';
    }
    const found = config.options.find(opt => opt.label === selectedSlip);
    return found ? found.price : '₦0';
  };

  const handleInitialSubmit = () => {
    if (type === 'tin_reg') {
      if (tinRegType === 'Individual TIN Registration') {
        if (!nin || !firstName || !lastName || !dob) {
          return Alert.alert('Error', 'Please fill in all individual registration fields.');
        }
      } else {
        if (!rcNumber || !cacTypeId) {
          return Alert.alert('Error', 'Please fill in all corporate registration fields.');
        }
      }
    } else if (type === 'tin_verify') {
      if (!inputValue.trim()) {
        return Alert.alert('Error', 'Please enter a valid TIN or CAC registration number.');
      }
    } else {
      if (!inputValue.trim()) {
        return Alert.alert('Error', 'Please enter a valid verification number.');
      }
    }
    setShowConfirm(true);
  };

  const handleSubmit = async () => {
    setShowConfirm(false);
    setLoading(true);
    try {
      let endpoint = '';
      let payloadData: any = {};
      const amt = getAmount();
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const timestamp = Date.now().toString().slice(-6);

      if (type === 'nin') {
        endpoint = '/api/nin/';
        const selectedOpt = config.options.find(o => o.label === selectedSlip);
        payloadData = {
          nin: inputValue.trim(),
          slip: selectedOpt ? selectedOpt.value : 'regular',
          ref: `NIN-${timestamp}-${randomNum}`,
          amount: amt
        };
      } else if (type === 'nin_phone') {
        endpoint = '/api/pnv/';
        const selectedOpt = config.options.find(o => o.label === selectedSlip);
        payloadData = {
          phone: inputValue.trim(),
          slip: selectedOpt ? selectedOpt.value : 'regular',
          ref: `PNV-${timestamp}-${randomNum}`,
          amount: amt
        };
      } else if (type === 'bvn') {
        endpoint = '/api/bvn/';
        const selectedOpt = config.options.find(o => o.label === selectedSlip);
        payloadData = {
          bvn: inputValue.trim(),
          slip: selectedOpt ? selectedOpt.value : 'regular',
          ref: `BVN-${timestamp}-${randomNum}`,
          amount: amt
        };
      } else if (type === 'tin_verify') {
        endpoint = '/api/tin/';
        payloadData = {
          tin: inputValue.trim(),
          ref: `TIN-V-${timestamp}-${randomNum}`,
          amount: amt
        };
      } else if (type === 'tin_reg') {
        endpoint = '/api/v1/tin/register/';
        if (tinRegType === 'Individual TIN Registration') {
          payloadData = {
            type: 'individual',
            nin: nin.trim(),
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            dateOfBirth: dob.trim(),
            ref: `TIN-I-${timestamp}-${randomNum}`,
            amount: amt
          };
        } else {
          payloadData = {
            type: 'corporate',
            rc: rcNumber.trim(),
            cac_type_id: parseInt(cacTypeId.trim()) || 0,
            ref: `TIN-C-${timestamp}-${randomNum}`,
            amount: amt
          };
        }
      }

      // 1. Check if user has configured a transaction PIN via backend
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

      // 2. Package action payload and route to PinVerification screen
      const actionPayload = {
        endpoint,
        data: {
          user_id: userId,
          ...payloadData
        },
        successHandler: (response: any) => {
          navigation.replace('SlipPreview', {
            slipData: response.data || response,
            ref: payloadData.ref,
            type: type,
            title: title
          });
        }
      };

      setLoading(false);
      navigation.navigate('PinVerification', {
        actionPayload,
        onSuccessRoute: 'SlipPreview'
      });

    } catch (error: any) {
      setLoading(false);
      Alert.alert('Error', error.response?.data?.message || error.message || 'Network error or connection failed.');
    }
  };

  const getConfirmationDetails = () => {
    if (type === 'tin_reg') {
      return tinRegType === 'Individual TIN Registration' ? [
        { label: 'Type', value: 'Individual TIN' },
        { label: 'NIN', value: nin },
        { label: 'Full Name', value: `${firstName} ${lastName}` },
        { label: 'Date of Birth', value: dob }
      ] : [
        { label: 'Type', value: 'Corporate CAC TIN' },
        { label: 'RC Number', value: rcNumber },
        { label: 'CAC Type ID', value: cacTypeId }
      ];
    } else if (type === 'tin_verify') {
      return [
        { label: 'TIN / CAC Number', value: inputValue }
      ];
    } else {
      return [
        { label: 'Slip Design', value: selectedSlip },
        { label: type === 'nin_phone' ? 'Phone Number' : `${type?.toUpperCase()} Number`, value: inputValue }
      ];
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{title || 'Verification'}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.subtitleTop}>{subtitle || 'Verify and Print Slips'}</Text>
        <Text style={styles.mainTitle}>{title || 'Verifications'}</Text>

        {/* 1. TIN REGISTRATION SCREEN */}
        {type === 'tin_reg' ? (
          <>
            <Text style={styles.label}>Registration Type</Text>
            <TouchableOpacity
              style={styles.dropdownSelector}
              onPress={() => setShowTinRegDropdown(!showTinRegDropdown)}
            >
              <Text style={styles.dropdownText}>{tinRegType}</Text>
              <Ionicons name={showTinRegDropdown ? "chevron-up" : "chevron-down"} size={20} color="#64748B" />
            </TouchableOpacity>

            {showTinRegDropdown && (
              <View style={styles.dropdownList}>
                {['Individual TIN Registration', 'Corporate CAC TIN Registration'].map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setTinRegType(item);
                      setShowTinRegDropdown(false);
                    }}
                  >
                    <Text style={styles.dropdownItemText}>{item}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {tinRegType === 'Individual TIN Registration' ? (
              <>
                <Text style={styles.label}>NIN</Text>
                <TextInput style={styles.input} placeholder="11-digit NIN" placeholderTextColor="#94A3B8" keyboardType="numeric" value={nin} onChangeText={setNin} />

                <Text style={styles.label}>First Name</Text>
                <TextInput style={styles.input} placeholder="First Name" placeholderTextColor="#94A3B8" value={firstName} onChangeText={setFirstName} />

                <Text style={styles.label}>Last Name</Text>
                <TextInput style={styles.input} placeholder="Last Name" placeholderTextColor="#94A3B8" value={lastName} onChangeText={setLastName} />

                <Text style={styles.label}>Date of Birth</Text>
                <TextInput style={styles.input} placeholder="YYYY-MM-DD" placeholderTextColor="#94A3B8" value={dob} onChangeText={setDob} />
              </>
            ) : (
              <>
                <Text style={styles.label}>RC Number</Text>
                <TextInput style={styles.input} placeholder="e.g. RC123456" placeholderTextColor="#94A3B8" value={rcNumber} onChangeText={setRcNumber} />

                <Text style={styles.label}>CAC Type ID</Text>
                <TextInput style={styles.input} placeholder="e.g. 2" placeholderTextColor="#94A3B8" keyboardType="numeric" value={cacTypeId} onChangeText={setCacTypeId} />
              </>
            )}

            <Text style={styles.label}>Amount To Pay</Text>
            <TextInput style={[styles.input, styles.disabledInput]} value={getAmountDisplay()} editable={false} />
          </>
        ) : type === 'tin_verify' ? (
          /* 2. TIN VERIFICATION SCREEN */
          <>
            <Text style={styles.label}>TIN / CAC Registration Number</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. 12345678-0001 or RC123456"
              placeholderTextColor="#94A3B8"
              value={inputValue}
              onChangeText={setInputValue}
            />
            <Text style={styles.label}>Amount To Pay</Text>
            <TextInput style={[styles.input, styles.disabledInput]} value={getAmountDisplay()} editable={false} />
          </>
        ) : (
          /* 3. STANDARD SLIP VERIFICATIONS (NIN, BVN, NIN Phone) */
          <>
            <Text style={styles.label}>Slip Design</Text>
            <TouchableOpacity
              style={styles.dropdownSelector}
              onPress={() => setShowDropdown(!showDropdown)}
            >
              <Text style={styles.dropdownText}>{selectedSlip}</Text>
              <Ionicons name={showDropdown ? "chevron-up" : "chevron-down"} size={20} color="#64748B" />
            </TouchableOpacity>

            {showDropdown && (
              <View style={styles.dropdownList}>
                {config.options.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={styles.dropdownItem}
                    onPress={() => {
                      setSelectedSlip(item.label);
                      setShowDropdown(false);
                    }}
                  >
                    <Text style={styles.dropdownItemText}>{item.label}</Text>
                    <Text style={styles.dropdownItemPrice}>{item.price}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Text style={styles.label}>
              {type === 'nin_phone' ? 'Phone Number' : `${type?.toUpperCase() || 'Number'} Number`}
            </Text>
            <TextInput
              style={styles.input}
              placeholder={type === 'nin_phone' ? 'Enter Phone Number' : `Enter ${type?.toUpperCase() || 'Number'}`}
              placeholderTextColor="#94A3B8"
              value={inputValue}
              onChangeText={setInputValue}
              keyboardType="numeric"
            />

            <Text style={styles.label}>Amount To Pay</Text>
            <TextInput style={[styles.input, styles.disabledInput]} value={getAmountDisplay()} editable={false} />
          </>
        )}

        <TouchableOpacity style={styles.button} onPress={handleInitialSubmit} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              {type === 'tin_reg' ? 'Register TIN' : type === 'tin_verify' ? 'Verify TIN' : `Verify ${type === 'nin_phone' ? 'Phone Number' : type?.toUpperCase() || 'NIN'}`}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>

      {/* Confirmation Modal */}
      <Modal visible={showConfirm} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowConfirm(false)}>
              <Ionicons name="close" size={24} color="#1E293B" />
            </TouchableOpacity>

            <Text style={styles.modalTitle}>Confirm Request</Text>
            <Text style={styles.modalSubtitle}>{title || 'Review your information before proceeding'}</Text>

            {getConfirmationDetails().map((detail, idx) => (
              <View key={idx} style={styles.modalDetailRow}>
                <Text style={styles.modalLabel}>{detail.label}</Text>
                <Text style={styles.modalVal} numberOfLines={1} ellipsizeMode="tail">{detail.value}</Text>
              </View>
            ))}

            <View style={styles.modalDetailRow}>
              <Text style={styles.modalLabel}>Total Amount</Text>
              <Text style={[styles.modalVal, { color: '#0D9488', fontSize: 18 }]}>{getAmountDisplay()}</Text>
            </View>

            <TouchableOpacity style={styles.confirmBtn} onPress={handleSubmit} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Proceed to Pay {getAmountDisplay()}</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20 },
  backButton: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#1E293B', marginLeft: 15 },
  content: { padding: 20, paddingBottom: 30 },
  subtitleTop: { fontSize: 13, fontWeight: '600', color: '#16A34A', textAlign: 'center', marginBottom: 4 },
  mainTitle: { fontSize: 22, fontWeight: '800', color: '#0F172A', textAlign: 'center', marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '600', color: '#1E293B', marginBottom: 8 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#0F172A',
    marginBottom: 20
  },
  disabledInput: { backgroundColor: '#F1F5F9', color: '#64748B' },
  dropdownSelector: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20
  },
  dropdownText: { fontSize: 16, color: '#0F172A' },
  dropdownList: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    marginBottom: 20,
    overflow: 'hidden'
  },
  dropdownItem: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  dropdownItemText: { fontSize: 15, color: '#1E293B' },
  dropdownItemPrice: { fontSize: 15, fontWeight: '700', color: '#0D9488' },
  button: {
    backgroundColor: '#16A34A',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2
  },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFFFFF', padding: 24, borderTopLeftRadius: 24, borderTopRightRadius: 24, width: '100%' },
  closeBtn: { alignSelf: 'flex-end', marginBottom: 10 },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#1E293B', marginBottom: 4 },
  modalSubtitle: { fontSize: 14, color: '#64748B', marginBottom: 20 },
  modalDetailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', marginBottom: 10 },
  modalLabel: { fontSize: 14, color: '#64748B', fontWeight: '500' },
  modalVal: { fontSize: 15, color: '#1E293B', fontWeight: '700', maxWidth: '60%', textAlign: 'right' },
  confirmBtn: { backgroundColor: '#0D9488', padding: 18, borderRadius: 16, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 }
});
