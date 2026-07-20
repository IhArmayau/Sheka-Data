import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

export default function ExamPinsScreen({ navigation }) {
  const [selectedExam, setSelectedExam] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const exams = [
    { id: 'WAEC', name: 'WAEC' },
    { id: 'NECO', name: 'NECO' },
    { id: 'NABTEB', name: 'NABTEB' },
  ];

  const handlePurchase = async () => {
    if (!selectedExam || !quantity) {
      Alert.alert("Error", "Please select an exam type and enter quantity");
      return;
    }

    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      Alert.alert("Success", `${selectedExam} Pin purchased successfully`);
    }, 2000);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.header}>Exam</Text>
        <TouchableOpacity onPress={() => navigation.navigate('History')}>
          <Text style={styles.historyText}>History</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.grid}>
        {exams.map((exam) => (
          <TouchableOpacity 
            key={exam.id} 
            style={[styles.examCard, selectedExam === exam.id && styles.activeCard]}
            onPress={() => setSelectedExam(exam.id)}
          >
            <Text style={styles.examText}>{exam.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <TextInput
        style={styles.input}
        placeholder="Quantity"
        keyboardType="numeric"
        value={quantity}
        onChangeText={setQuantity}
        placeholderTextColor="#94A3B8"
      />

      <TouchableOpacity
        style={styles.button}
        onPress={handlePurchase}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.buttonText}>Purchase</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#FFFFFF' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 30 },
  header: { fontSize: 22, fontWeight: '700', color: '#0F172A' },
  historyText: { fontSize: 16, fontWeight: '600', color: '#0F172A' },
  grid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  examCard: { width: '30%', height: 80, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'center', justifyContent: 'center' },
  activeCard: { borderColor: '#059669', backgroundColor: '#ECFDF5' }, // Teal accent
  examText: { fontWeight: '600', color: '#0F172A' },
  input: { backgroundColor: '#F8FAFC', padding: 18, borderRadius: 8, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 20 },
  button: { backgroundColor: '#0F172A', padding: 18, borderRadius: 8, alignItems: 'center' }, // Dark theme primary
  buttonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 }
});
