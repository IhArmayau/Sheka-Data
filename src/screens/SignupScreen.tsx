import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import axios from 'axios';

// Updated to your live Render production URL
const API_BASE_URL = 'https://iharmayau-shekadata.hf.space';

export default function SignupScreen({ navigation }: any) {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (phone.length < 10 || pin.length !== 6) {
      Alert.alert("Invalid Input", "Please enter a valid phone number and 6-digit PIN.");
      return;
    }

    setLoading(true);
    try {
      // Using the same login endpoint which handles creation if user doesn't exist
      await axios.post(`${API_BASE_URL}/api/login`, { phone, password: pin });
      Alert.alert("Success", "Account created successfully!", [
        { text: "OK", onPress: () => navigation.navigate('Login') }
      ]);
    } catch (error) {
      Alert.alert("Signup Failed", "Could not create account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Create Account</Text>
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

      <TouchableOpacity style={styles.button} onPress={handleSignup} disabled={loading}>
        {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.btnText}>Sign Up</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#F8FAFC' },
  header: { fontSize: 24, fontWeight: '700', marginBottom: 20, textAlign: 'center' },
  input: { backgroundColor: '#FFF', padding: 15, borderRadius: 12, marginBottom: 15, borderWidth: 1, borderColor: '#E2E8F0' },
  button: { backgroundColor: '#0D9488', padding: 16, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '700' },
  link: { marginTop: 15, color: '#0D9488', textAlign: 'center' }
});
