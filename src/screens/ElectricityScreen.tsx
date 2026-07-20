import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  ActivityIndicator 
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ElectricityScreen({ navigation }) {
  const [biller, setBiller] = useState('');
  const [billersList, setBillersList] = useState([]);
  const [meterType, setMeterType] = useState('PREPAID');
  const [meterNumber, setMeterNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Fetch billers from your API on component mount
  useEffect(() => {
    const fetchBillers = async () => {
      try {
        // Replace with your actual endpoint to get list of billers
        const response = await fetch('https://smeapi.com.ng/api/electricity/billers/');
        const data = await response.json();
        setBillersList(data);
      } catch (error) {
        console.error("Error fetching billers:", error);
      }
    };
    fetchBillers();
  }, []);

  const handleNext = async () => {
    if (!biller || !meterNumber || !amount) {
      Alert.alert("Error", "Please complete all fields");
      return;
    }

    setIsLoading(true);
    try {
      // API call to verify the meter
      const response = await fetch('https://smeapi.com.ng/api/electricity/verify/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ biller, meter_number: meterNumber, meter_type: meterType })
      });
      
      const result = await response.json();
      
      if (response.ok) {
        Alert.alert("Verified", `Customer: ${result.customer_name}. Proceed to payment?`);
      } else {
        Alert.alert("Error", result.message || "Verification failed");
      }
    } catch (error) {
      Alert.alert("Error", "Network request failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.header}>Electricity</Text>
      </View>

      {/* Dropdown placeholder - Use a Picker component here */}
      <TouchableOpacity style={styles.dropdown}>
        <Text style={styles.placeholderText}>{biller || "Select Biller"}</Text>
      </TouchableOpacity>

      <View style={styles.toggleContainer}>
        <TouchableOpacity 
          style={[styles.toggleBtn, meterType === 'POSTPAID' && styles.activeToggle]} 
          onPress={() => setMeterType('POSTPAID')}
        >
          <Text style={meterType === 'POSTPAID' ? styles.activeText : styles.inactiveText}>POSTPAID</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.toggleBtn, meterType === 'PREPAID' && styles.activeToggle]} 
          onPress={() => setMeterType('PREPAID')}
        >
          <Text style={meterType === 'PREPAID' ? styles.activeText : styles.inactiveText}>PREPAID</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Meter number"
        keyboardType="numeric"
        value={meterNumber}
        onChangeText={setMeterNumber}
      />
      <TextInput
        style={styles.input}
        placeholder="Amount"
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
      />

      <TouchableOpacity style={styles.button} onPress={handleNext} disabled={isLoading}>
        {isLoading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Next</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // ... Styles remain the same as the previous version
  container: { flex: 1, padding: 20, backgroundColor: '#FFFFFF' },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 15 },
  header: { fontSize: 20, fontWeight: '700', color: '#1E293B' },
  dropdown: { backgroundColor: '#F8FAFC', padding: 18, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 15 },
  toggleContainer: { flexDirection: 'row', marginBottom: 15, gap: 10 },
  toggleBtn: { flex: 1, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#0D9488', alignItems: 'center' },
  activeToggle: { backgroundColor: '#0D9488' },
  activeText: { color: '#FFFFFF', fontWeight: '600' },
  inactiveText: { color: '#0D9488', fontWeight: '600' },
  input: { backgroundColor: '#F8FAFC', padding: 15, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#E2E8F0' },
  button: { backgroundColor: '#0D9488', padding: 18, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  placeholderText: { color: '#64748B' }
});
