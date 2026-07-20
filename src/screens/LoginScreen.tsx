import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import axios from 'axios';

// Updated to your live Render URL
const API_BASE_URL = 'https://iharmayau-shekadata.hf.space';

export default function LoginScreen({ navigation, onLoginSuccess }: any) {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (phone.length < 10 || pin.length < 4) {
      Alert.alert("Invalid Input", "Please enter a valid phone number and at least a 4-digit PIN.");
      return;
    }

    setLoading(true);
    try {
      console.log("Attempting to connect to:", `${API_BASE_URL}/api/login`);

      const response = await axios.post(`${API_BASE_URL}/api/login`, {
        phone: phone,
        password: pin
      });

      console.log("Login Success:", response.data);

      if (response.data.status === 'success') {
        // CALL THIS: It updates the state in App.tsx and automatically switches to 'App'
        // We pass the user_id here so App.tsx can provide it to your Home screen
        if (onLoginSuccess) {
          onLoginSuccess(response.data.user_id);
        }
      }
    } catch (error: any) {
      console.error("Login Error Details:", error.message);
      Alert.alert("Login Failed", "Could not connect to server. Check your connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.header}>Welcome Back</Text>
        <Text style={styles.subHeader}>Sign in with your PIN</Text>

        <TextInput
          style={styles.input}
          placeholder="Phone Number"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          maxLength={11}
        />
        <TextInput
          style={styles.input}
          placeholder="6-Digit PIN"
          value={pin}
          onChangeText={setPin}
          keyboardType="numeric"
          secureTextEntry
          maxLength={6}
        />

        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.btnText}>Login</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.linkContainer}
          onPress={() => navigation.navigate('Signup')}
        >
          <Text style={styles.link}>Don't have an account? Sign Up</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#F8FAFC' },
  card: { backgroundColor: '#FFFFFF', padding: 25, borderRadius: 20, elevation: 5 },
  header: { fontSize: 24, fontWeight: '700', marginBottom: 5, color: '#1E293B', textAlign: 'center' },
  subHeader: { fontSize: 14, color: '#64748B', marginBottom: 25, textAlign: 'center' },
  input: { backgroundColor: '#F1F5F9', padding: 15, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: '#E2E8F0', fontSize: 16 },
  button: { backgroundColor: '#0D9488', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  linkContainer: { marginTop: 20, alignItems: 'center' },
  link: { color: '#0D9488', fontWeight: '600', fontSize: 14 }
});
