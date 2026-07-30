import React, { useState, useEffect } from 'react';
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
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import { mockApi } from '../mockApi';

export default function LoginScreen({ navigation, onLoginSuccess }: any) {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isReturningUser, setIsReturningUser] = useState(false);
  const [hasBiometricsHardware, setHasBiometricsHardware] = useState(false);
  const [showPin, setShowPin] = useState(false);

  useEffect(() => {
    checkSavedSessionAndBiometrics();
  }, []);

  const checkSavedSessionAndBiometrics = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      setHasBiometricsHardware(compatible);

      const savedPhone = await SecureStore.getItemAsync('saved_phone');
      if (savedPhone) {
        setPhone(savedPhone);
        setIsReturningUser(true);

        if (compatible) {
          handleBiometricLogin(savedPhone);
        }
      }
    } catch (error) {
      console.log('Error checking session/biometrics:', error);
    }
  };

  const handleLogin = async () => {
    const activePhone = phone;
    if (!activePhone || activePhone.length < 10 || pin.length < 4) {
      Alert.alert("Invalid Input", "Please enter a valid phone number and 4-6 digit PIN.");
      return;
    }

    setLoading(true);
    try {
      const response = await mockApi.post('/api/login', {
        phone: activePhone,
        password: pin
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      const userId = data.user_id || activePhone;

      if (rememberMe) {
        await SecureStore.setItemAsync('saved_phone', activePhone);
        await SecureStore.setItemAsync('saved_user_id', userId);
      } else {
        await SecureStore.deleteItemAsync('saved_phone');
        await SecureStore.deleteItemAsync('saved_user_id');
      }

      if (onLoginSuccess) {
        onLoginSuccess(userId);
      }
    } catch (error: any) {
      Alert.alert("Login Failed", error.message || "Please check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricLogin = async (preloadedPhone?: string) => {
    try {
      const targetPhone = preloadedPhone || phone;
      const savedUserId = await SecureStore.getItemAsync('saved_user_id');

      if (!targetPhone) {
        Alert.alert("No Saved Account", "Please log in with your phone number and PIN at least once first.");
        return;
      }

      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        Alert.alert("No Biometrics Found", "Please set up fingerprint or face recognition in your phone settings.");
        return;
      }

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Log in to Sheka Data with Biometrics',
        fallbackLabel: 'Use PIN instead',
      });

      if (result.success) {
        if (onLoginSuccess) {
          onLoginSuccess(savedUserId || targetPhone);
        }
      }
    } catch (error) {
      console.log('Biometric authentication error:', error);
    }
  };

  const handleSwitchAccount = async () => {
    await SecureStore.deleteItemAsync('saved_phone');
    await SecureStore.deleteItemAsync('saved_user_id');
    setPhone('');
    setPin('');
    setIsReturningUser(false);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Login</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* --- BRAND / USER PROFILE HEADER --- */}
        <View style={styles.brandContainer}>
          {isReturningUser ? (
            <>
              {/* OPay Style Centralized User Profile Section */}
              <View style={styles.opayLogoRow}>
                <Image
                  source={require('../../assets/images/Sheka2.png')}
                  style={styles.logoImage}
                  resizeMode="contain"
                />
              </View>
              <View style={styles.opayUserInfoRow}>
                <Text style={styles.opayUserNameDisplay}>
                  USER ({phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')})
                </Text>
                <TouchableOpacity onPress={handleSwitchAccount} style={styles.switchAccountLink}>
                  <Text style={styles.switchAccountLinkText}>Switch?</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <Image
                source={require('../../assets/images/Sheka2.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
              <Text style={styles.welcomeBackText}>Welcome! Please enter your details to continue.</Text>
            </>
          )}
        </View>

        {/* --- CONDITIONAL: FULL PHONE INPUT FOR NEW USERS ONLY --- */}
        {!isReturningUser && (
          <>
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
          </>
        )}

        {/* --- PASSWORD / PIN INPUT --- */}
        <Text style={styles.label}>Password / PIN</Text>
        <View style={styles.passwordInputContainer}>
          <TextInput
            style={styles.passwordField}
            placeholder="Enter 6-digit Password"
            placeholderTextColor="#94A3B8"
            keyboardType="numeric"
            secureTextEntry={!showPin}
            maxLength={6}
            value={pin}
            onChangeText={setPin}
          />
          <TouchableOpacity
            style={styles.eyeIconBtn}
            onPress={() => setShowPin(!showPin)}
            activeOpacity={0.7}
          >
            <Ionicons name={showPin ? "eye-off" : "eye"} size={20} color="#64748B" />
          </TouchableOpacity>
        </View>

        <View style={styles.optionsRow}>
          {!isReturningUser ? (
            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => setRememberMe(!rememberMe)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                {rememberMe && <Ionicons name="checkmark" size={12} color="#FFFFFF" />}
              </View>
              <Text style={styles.rememberText}>Remember Password</Text>
            </TouchableOpacity>
          ) : (
            <View />
          )}

          <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
            <Text style={styles.forgotText}>Forgot Password?</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.loginButton}
          onPress={handleLogin}
          disabled={loading}
          activeOpacity={0.85}
        >
          {loading ? (
            <ActivityIndicator color="#065F46" />
          ) : (
            <Text style={styles.loginButtonText}>Login</Text>
          )}
        </TouchableOpacity>

        {!isReturningUser && (
          <TouchableOpacity
            style={styles.createAccountButton}
            onPress={() => navigation.navigate('Signup')}
            activeOpacity={0.85}
          >
            <Text style={styles.createAccountText}>Create a new account</Text>
          </TouchableOpacity>
        )}

        {hasBiometricsHardware && (
          <View style={styles.biometricContainer}>
            <Text style={styles.biometricLabel}>Login with fingerprint</Text>
            <TouchableOpacity
              style={styles.fingerprintIconCircle}
              onPress={() => handleBiometricLogin()}
              activeOpacity={0.7}
            >
              <Ionicons name="finger-print" size={32} color="#059669" />
            </TouchableOpacity>
          </View>
        )}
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
  brandContainer: { alignItems: 'center', marginVertical: 10 },
  logoImage: {
    width: 140,
    height: 70,
    marginBottom: 4,
  },
  welcomeBackText: { fontSize: 13, color: '#64748B', fontWeight: '500', marginTop: 4, textAlign: 'center' },
  opayLogoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  opayUserInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  opayUserNameDisplay: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    letterSpacing: 0.3,
  },
  switchAccountLink: {
    marginLeft: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  switchAccountLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0D9488',
  },
  label: { fontSize: 13, fontWeight: '600', color: '#64748B', marginBottom: 6, marginTop: 12 },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 12,
    marginBottom: 4,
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
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 4,
    overflow: 'hidden'
  },
  passwordField: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 15,
    fontSize: 15,
    color: '#0F172A',
    fontWeight: '500',
  },
  eyeIconBtn: {
    paddingHorizontal: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 24
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    backgroundColor: '#F8FAFC'
  },
  checkboxChecked: {
    backgroundColor: '#059669',
    borderColor: '#059669'
  },
  rememberText: { fontSize: 13, color: '#64748B', fontWeight: '500' },
  forgotText: { fontSize: 13, color: '#059669', fontWeight: '700' },
  loginButton: {
    backgroundColor: '#5EEAD4',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    marginBottom: 12,
    shadowColor: '#5EEAD4',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2
  },
  loginButtonText: { color: '#065F46', fontWeight: '700', fontSize: 16 },
  createAccountButton: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#5EEAD4',
    marginBottom: 30
  },
  createAccountText: { color: '#0D9488', fontWeight: '700', fontSize: 16 },
  biometricContainer: {
    alignItems: 'center',
    marginTop: 10
  },
  biometricLabel: {
    fontSize: 13,
    color: '#94A3B8',
    marginBottom: 12,
    fontWeight: '500'
  },
  fingerprintIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#A7F3D0'
  }
});
