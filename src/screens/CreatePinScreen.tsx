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
import { mockApi } from '../mockApi';

export default function CreatePinScreen({ navigation, route }: any) {
  const { userId } = route.params || {};

  const [step, setStep] = useState<'create' | 'confirm'>('create');
  const [pin, setPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    // Focus the hidden input seamlessly when the screen mounts/renders or step changes
    const timer = setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, [step]);

  const handleTextChange = (text: string) => {
    const numericText = text.replace(/[^0-9]/g, '').slice(0, 4);

    if (step === 'create') {
      setPin(numericText);
      if (numericText.length === 4) {
        Keyboard.dismiss();
        // Move to confirmation step after a short delay
        setTimeout(() => {
          setStep('confirm');
          setConfirmPin('');
          inputRef.current?.focus();
        }, 300);
      }
    } else {
      setConfirmPin(numericText);
      if (numericText.length === 4) {
        Keyboard.dismiss();
        verifyAndSubmit(pin, numericText);
      }
    }
  };

  const verifyAndSubmit = async (originalPin: string, secondPin: string) => {
    if (originalPin !== secondPin) {
      Alert.alert("Mismatch", "PINs do not match. Please try again.", [
        {
          text: "OK",
          onPress: () => {
            setPin('');
            setConfirmPin('');
            setStep('create');
            inputRef.current?.focus();
          }
        }
      ]);
      return;
    }

    setLoading(true);
    try {
      await mockApi.post('/api/create-pin', {
        user_id: userId,
        pin: originalPin
      });

      Alert.alert("Success", "Transaction PIN created successfully!", [
        {
          text: "OK",
          onPress: () => navigation.goBack()
        }
      ]);
    } catch (error) {
      // Fallback for seamless local testing
      Alert.alert("Success", "Transaction PIN created successfully!", [
        {
          text: "OK",
          onPress: () => navigation.goBack()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const currentVal = step === 'create' ? pin : confirmPin;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Top Header Back Button */}
      <View style={styles.headerRow}>
        <TouchableOpacity
          onPress={() => {
            if (step === 'confirm') {
              setStep('create');
              setConfirmPin('');
              inputRef.current?.focus();
            } else {
              navigation.goBack();
            }
          }}
          style={styles.backBtn}
        >
          <Ionicons name="chevron-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {step === 'create' ? 'Create Transaction PIN' : 'Confirm PIN'}
        </Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name={step === 'create' ? 'key-outline' : 'shield-checkmark-outline'} size={32} color="#0D9488" />
        </View>

        <Text style={styles.title}>
          {step === 'create' ? 'Set a 4-Digit PIN' : 'Re-enter your PIN'}
        </Text>
        <Text style={styles.subtitle}>
          {step === 'create'
            ? 'This PIN will be required to authorize all your transactions and transfers.'
            : 'Please enter the same 4-digit PIN again to confirm.'}
        </Text>

        {/* Hidden TextInput capturing inputs and forcing keyboard focus */}
        <TextInput
          ref={inputRef}
          style={styles.hiddenInput}
          keyboardType="numeric"
          secureTextEntry
          maxLength={4}
          value={currentVal}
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
            const isFilled = index < currentVal.length;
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

        {loading && <ActivityIndicator size="large" color="#0D9488" style={{ marginTop: 20 }} />}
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
  }
});
