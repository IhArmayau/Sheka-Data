import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  ScrollView,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { mockApi } from '../mockApi';

export default function ForgotPasswordScreen({ navigation }: any) {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);

  const handleResetRequest = async () => {
    if (!phone || phone.length < 10) {
      Alert.alert("Invalid Phone Number", "Please enter a valid 11-digit phone number.");
      return;
    }

    setLoading(true);
    try {
      // Sends the real phone number to your backend API endpoint
      const response: any = await mockApi.post('/api/auth/forgot-password', { phone });
      
      const result = typeof response.json === 'function' ? await response.json() : response.data;

      Alert.alert(
        "Reset Instructions Sent",
        result?.message || "If an account exists with this phone number, support instructions or an OTP have been triggered.",
        [{ text: "OK", onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      console.error("Forgot password error:", error);
      Alert.alert(
        "Request Failed",
        error?.response?.data?.message || "Unable to process password reset at the moment. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Forgot Password</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.brandContainer}>
          <Image
            source={require('../../assets/images/Sheka2.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
          <Text style={styles.instructionText}>
            Enter your registered phone number below and we will help you reset your PIN or password.
          </Text>
        </View>

        <Text style={styles.label}>Phone Number</Text>
        <View style={styles.phoneInputContainer}>
          <View style={styles.prefixBox}>
            <Text style={styles.flag}>🇳🇬</Text>
            <Text style={styles.prefixText}>+234</Text>
          </View>
          <TextInput
            style={styles.phoneField}
            placeholder="Enter phone number"
            placeholderTextColor="#94A3B8"
            keyboardType="phone-pad"
            maxLength={11}
            value={phone}
            onChangeText={setPhone}
          />
        </View>

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleResetRequest}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#065F46" />
          ) : (
            <Text style={styles.submitButtonText}>Reset Password</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.backToLoginContainer}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backToLoginText}>Remember your password? <Text style={styles.loginLink}>Login</Text></Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 17, fontWeight: '700', color: '#0F172A' },
  scrollContent: { paddingHorizontal: 24, paddingVertical: 20 },
  brandContainer: { alignItems: 'center', marginVertical: 20 },
  logoImage: { width: 140, height: 70, marginBottom: 12 },
  instructionText: { fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 20 },
  label: { fontSize: 13, fontWeight: '600', color: '#64748B', marginBottom: 6, marginTop: 12 },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    marginBottom: 24,
    overflow: 'hidden'
  },
  prefixBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 15,
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
    backgroundColor: '#F1F5F9'
  },
  flag: { fontSize: 18, marginRight: 6 },
  prefixText: { fontSize: 15, fontWeight: '700', color: '#0F172A' },
  phoneField: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 15,
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '500'
  },
  submitButton: {
    backgroundColor: '#5EEAD4',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#5EEAD4',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2
  },
  submitButtonText: { color: '#065F46', fontWeight: '700', fontSize: 16 },
  backToLoginContainer: { alignItems: 'center', marginTop: 10 },
  backToLoginText: { fontSize: 14, color: '#64748B' },
  loginLink: { color: '#0D9488', fontWeight: '700' }
});
