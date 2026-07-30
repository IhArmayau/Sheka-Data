import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert,
  Keyboard
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import { mockApi } from '../mockApi';

export default function PinVerificationScreen({ navigation, route }: any) {
  // Extract parameters passed from the previous checkout/purchase screen
  const { actionPayload, onSuccessRoute } = route.params || {};
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<TextInput>(null);

  // States for handling Forgot PIN OTP Flow via Termii
  const [isResetting, setIsResetting] = useState(false);
  const [resetStep, setResetStep] = useState<'phone' | 'otp' | 'new_pin'>('phone');
  const [phone, setPhone] = useState('');
  const [pinId, setPinId] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPin, setNewPin] = useState('');

  useEffect(() => {
    // Focus the hidden input seamlessly when the screen mounts/renders
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, [isResetting]);

  const handleVerifyPin = async (enteredPin: string) => {
    if (enteredPin.length !== 4) return;

    Keyboard.dismiss();
    setLoading(true);
    try {
      // Execute request using endpoint and safely unpack data if wrapped, or fallback to root spread
      const endpoint = actionPayload?.endpoint;
      
      // Get stored user_id from SecureStore to ensure proper validation against backend
      const storedUserId = await SecureStore.getItemAsync('saved_user_id');
      
      const requestData = actionPayload?.data 
        ? { pin: enteredPin, user_id: storedUserId, ...actionPayload.data } 
        : { pin: enteredPin, user_id: storedUserId, ...actionPayload };

      const response: any = await mockApi.post(endpoint, requestData);
      const resData = response?.data || response;

      if (resData?.success || resData?.ok || resData?.status === 'success' || resData) {
        Alert.alert("Success", "Transaction completed successfully!", [
          {
            text: "OK",
            onPress: () => {
              if (onSuccessRoute) {
                navigation.navigate(onSuccessRoute);
              } else {
                navigation.goBack();
              }
            }
          }
        ]);
      } else {
        Alert.alert("Verification Failed", resData?.error || "Transaction failed. Please try again.");
        setPin('');
        inputRef.current?.focus();
      }
    } catch (error: any) {
      console.error("Transaction failed:", error?.response?.data || error.message);
      Alert.alert("Error", error?.response?.data?.error || error?.response?.data?.message || error.message || "Something went wrong.");
      setPin('');
      inputRef.current?.focus();
    } finally {
      setLoading(false);
    }
  };

  const handleTextChange = (text: string) => {
    // Only allow numbers and limit to 4 digits
    const numericText = text.replace(/[^0-9]/g, '').slice(0, 4);
    setPin(numericText);

    // Automatically trigger verification once 4 digits are entered
    if (numericText.length === 4) {
      handleVerifyPin(numericText);
    }
  };

  // --- Forgot PIN Flow Handlers (Termii OTP Integration) ---
  const handleRequestOtp = async () => {
    if (!phone || phone.length < 10) {
      Alert.alert("Invalid Phone", "Please enter your registered phone number.");
      return;
    }

    setLoading(true);
    try {
      const response: any = await mockApi.post('/api/forgot-password', { phone });
      const data = response?.data || response;

      if (response.ok || data?.success) {
        setPinId(data.pin_id);
        setResetStep('otp');
        Alert.alert("OTP Sent", "A verification code has been sent to your phone via SMS.");
      } else {
        Alert.alert("Error", data?.error || "Failed to send OTP.");
      }
    } catch (error: any) {
      Alert.alert("Error", error?.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtpAndReset = async () => {
    if (!otpCode || otpCode.length < 4 || !newPin || newPin.length < 4) {
      Alert.alert("Invalid Input", "Please provide the OTP code and a new 4-6 digit PIN.");
      return;
    }

    setLoading(true);
    try {
      const response: any = await mockApi.post('/api/verify-reset-otp', {
        pin_id: pinId,
        pin: otpCode,
        phone: phone,
        new_pin: newPin
      });
      const data = response?.data || response;

      if (response.ok || data?.status === 'success') {
        Alert.alert("Success", "PIN reset successfully! You can now use your new PIN.", [
          { text: "OK", onPress: () => { setIsResetting(false); setResetStep('phone'); } }
        ]);
      } else {
        Alert.alert("Verification Failed", data?.error || "Invalid OTP code.");
      }
    } catch (error: any) {
      Alert.alert("Error", error?.message || "Failed to verify OTP.");
    } finally {
      setLoading(false);
    }
  };

  if (isResetting) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => { setIsResetting(false); setResetStep('phone'); }} style={styles.backBtn}>
            <Ionicons name="chevron-back" size={24} color="#0F172A" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Reset Transaction PIN</Text>
          <View style={{ width: 24 }} />
        </View>

        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Ionicons name="key-outline" size={32} color="#0D9488" />
          </View>

          {resetStep === 'phone' && (
            <>
              <Text style={styles.title}>Verify Phone Number</Text>
              <Text style={styles.subtitle}>Enter your registered phone number to receive an SMS verification code.</Text>

              <View style={styles.inputContainer}>
                <View style={styles.prefixBox}>
                  <Text style={styles.flag}>🇳🇬</Text>
                  <Text style={styles.prefixText}>+234</Text>
                </View>
                <TextInput
                  style={styles.textField}
                  placeholder="Enter phone number"
                  placeholderTextColor="#94A3B8"
                  keyboardType="phone-pad"
                  maxLength={11}
                  value={phone}
                  onChangeText={setPhone}
                />
              </View>

              <TouchableOpacity
                style={[styles.verifyButton, (!phone || phone.length < 10) && styles.verifyButtonDisabled]}
                onPress={handleRequestOtp}
                disabled={loading || !phone || phone.length < 10}
                activeOpacity={0.85}
              >
                {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.verifyButtonText}>Send OTP Code</Text>}
              </TouchableOpacity>
            </>
          )}

          {resetStep === 'otp' && (
            <>
              <Text style={styles.title}>Enter SMS OTP</Text>
              <Text style={styles.subtitle}>Enter the verification code sent to {phone} and your new PIN.</Text>

              <TextInput
                style={styles.fullTextField}
                placeholder="Enter 6-digit OTP Code"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                maxLength={6}
                value={otpCode}
                onChangeText={setOtpCode}
              />

              <TextInput
                style={styles.fullTextField}
                placeholder="Enter New 4-digit PIN"
                placeholderTextColor="#94A3B8"
                keyboardType="numeric"
                secureTextEntry
                maxLength={4}
                value={newPin}
                onChangeText={setNewPin}
              />

              <TouchableOpacity
                style={[styles.verifyButton, (!otpCode || !newPin) && styles.verifyButtonDisabled]}
                onPress={handleVerifyOtpAndReset}
                disabled={loading || !otpCode || !newPin}
                activeOpacity={0.85}
              >
                {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.verifyButtonText}>Reset PIN</Text>}
              </TouchableOpacity>
            </>
          )}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Top Header Back Button */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Enter Transaction PIN</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="lock-closed" size={32} color="#0D9488" />
        </View>

        <Text style={styles.title}>Confirm Your PIN</Text>
        <Text style={styles.subtitle}>Please enter your 4-digit transaction PIN to authorize this action.</Text>

        {/* Hidden TextInput that captures keyboard strokes and forces focus */}
        <TextInput
          ref={inputRef}
          style={styles.hiddenInput}
          keyboardType="numeric"
          secureTextEntry
          maxLength={4}
          value={pin}
          onChangeText={handleTextChange}
          autoFocus={false}
        />

        {/* Visual Dot Indicators */}
        <TouchableOpacity
          activeOpacity={1}
          style={styles.dotsRow}
          onPress={() => inputRef.current?.focus()}
        >
          {[0, 1, 2, 3].map((index) => {
            const isFilled = index < pin.length;
            return (
              <View
                key={index}
                style={[styles.dotBox, isFilled && styles.dotBoxFilled]}
              >
                {isFilled && <View style={styles.dotFilled} />}
              </View>
            );
          })}
        </TouchableOpacity>

        {/* Action Button or Loading Indicator */}
        <View style={styles.footer}>
          {loading ? (
            <ActivityIndicator size="large" color="#0D9488" style={{ marginTop: 20 }} />
          ) : (
            <TouchableOpacity
              style={[styles.verifyButton, pin.length < 4 && styles.verifyButtonDisabled]}
              onPress={() => handleVerifyPin(pin)}
              disabled={pin.length < 4}
              activeOpacity={0.85}
            >
              <Text style={styles.verifyButtonText}>Authorize Payment</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity onPress={() => setIsResetting(true)}>
            <Text style={styles.forgotText}>Forgot PIN?</Text>
          </TouchableOpacity>
        </View>
      </View>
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
  content: { flex: 1, paddingHorizontal: 24, alignItems: 'center', paddingTop: 40 },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F0FDFA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#CCFBF1'
  },
  title: { fontSize: 22, fontWeight: '800', color: '#1E293B', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#64748B', textAlign: 'center', marginBottom: 40, paddingHorizontal: 10 },
  hiddenInput: {
    position: 'absolute',
    width: 1,
    height: 1,
    opacity: 0
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    gap: 16
  },
  dotBox: {
    width: 50,
    height: 55,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center'
  },
  dotBoxFilled: {
    borderColor: '#0D9488',
    backgroundColor: '#F0FDFA'
  },
  dotFilled: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#0D9488'
  },
  footer: { width: '100%', alignItems: 'center' },
  verifyButton: {
    width: '100%',
    backgroundColor: '#0D9488',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#0D9488',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2
  },
  verifyButtonDisabled: {
    backgroundColor: '#CBD5E1',
    shadowOpacity: 0
  },
  verifyButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  forgotText: { fontSize: 14, color: '#0D9488', fontWeight: '700', marginTop: 10 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    marginBottom: 24,
    overflow: 'hidden',
    width: '100%'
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
  textField: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 15,
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '500'
  },
  fullTextField: {
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 15,
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '500',
    marginBottom: 16
  }
});
