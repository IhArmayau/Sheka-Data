import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, Switch, ScrollView, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function SecurityScreen({ navigation, route }: any) {
  const userId = route?.params?.userId || '';

  const [biometricEnabled, setBiometricEnabled] = useState(true);
  const [transactionPinRequired, setTransactionPinRequired] = useState(true);

  // Pin state variables
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');

  const handleBiometricToggle = (value: boolean) => {
    setBiometricEnabled(value);
    Alert.alert(
      value ? 'Biometrics Enabled' : 'Biometrics Disabled',
      value 
        ? 'Fingerprint/Face ID login and verification have been enabled.' 
        : 'Fingerprint/Face ID has been disabled.'
    );
  };

  const handlePinToggle = (value: boolean) => {
    setTransactionPinRequired(value);
  };

  const handleUpdatePin = () => {
    if (oldPin.length !== 6 || newPin.length !== 6 || confirmPin.length !== 6) {
      Alert.alert('Invalid PIN', 'All PIN fields must be exactly 6 digits.');
      return;
    }
    if (newPin !== confirmPin) {
      Alert.alert('PIN Mismatch', 'New PIN and Confirm PIN do not match.');
      return;
    }
    Alert.alert('Success', 'Transaction / Login PIN updated successfully!');
    setOldPin('');
    setNewPin('');
    setConfirmPin('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.title}>Security Settings</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Biometric Toggle */}
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="finger-print" size={22} color="#0D9488" style={{ marginRight: 12 }} />
            <View>
              <Text style={styles.settingTitle}>Biometric Authentication</Text>
              <Text style={styles.settingDesc}>Use fingerprint or Face ID for login</Text>
            </View>
          </View>
          <Switch
            value={biometricEnabled}
            onValueChange={handleBiometricToggle}
            trackColor={{ false: '#CBD5E1', true: '#5eead4' }}
            thumbColor={biometricEnabled ? '#0D9488' : '#F1F5F9'}
          />
        </View>

        {/* Require PIN for transactions */}
        <View style={styles.settingRow}>
          <View style={styles.settingInfo}>
            <Ionicons name="keypad" size={22} color="#0D9488" style={{ marginRight: 12 }} />
            <View>
              <Text style={styles.settingTitle}>Require PIN on Transfers</Text>
              <Text style={styles.settingDesc}>Prompt 6-digit PIN before sending money</Text>
            </View>
          </View>
          <Switch
            value={transactionPinRequired}
            onValueChange={handlePinToggle}
            trackColor={{ false: '#CBD5E1', true: '#5eead4' }}
            thumbColor={transactionPinRequired ? '#0D9488' : '#F1F5F9'}
          />
        </View>

        {/* Change PIN Section */}
        <View style={styles.pinSection}>
          <Text style={styles.sectionHeaderTitle}>Change 6-Digit PIN</Text>
          
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Current PIN</Text>
            <TextInput
              style={styles.input}
              value={oldPin}
              onChangeText={setOldPin}
              keyboardType="numeric"
              secureTextEntry
              maxLength={6}
              placeholder="Enter current 6-digit PIN"
              placeholderTextColor="#94A3B8"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>New PIN</Text>
            <TextInput
              style={styles.input}
              value={newPin}
              onChangeText={setNewPin}
              keyboardType="numeric"
              secureTextEntry
              maxLength={6}
              placeholder="Enter new 6-digit PIN"
              placeholderTextColor="#94A3B8"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Confirm New PIN</Text>
            <TextInput
              style={styles.input}
              value={confirmPin}
              onChangeText={setConfirmPin}
              keyboardType="numeric"
              secureTextEntry
              maxLength={6}
              placeholder="Confirm new 6-digit PIN"
              placeholderTextColor="#94A3B8"
            />
          </View>

          <TouchableOpacity style={styles.pinBtn} onPress={handleUpdatePin}>
            <Text style={styles.pinBtnText}>Update PIN</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 14, backgroundColor: '#FFFFFF', borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  backBtn: { padding: 4 },
  title: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12
  },
  settingInfo: { flexDirection: 'row', alignItems: 'center', flex: 1, marginRight: 10 },
  settingTitle: { fontSize: 15, fontWeight: '600', color: '#1E293B' },
  settingDesc: { fontSize: 12, color: '#64748B', marginTop: 2 },
  pinSection: { marginTop: 20, borderTopWidth: 1, borderTopColor: '#E2E8F0', paddingTop: 20 },
  sectionHeaderTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 14 },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#475569', marginBottom: 6 },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '500'
  },
  pinBtn: {
    backgroundColor: '#0D9488',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
    elevation: 2
  },
  pinBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' }
});
