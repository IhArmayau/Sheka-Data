import React, { useState } from 'react';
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

export default function ExamPinsScreen({ navigation }) {
  const [examType, setExamType] = useState('');
  const [quantity, setQuantity] = useState('');
  const [amount, setAmount] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handlePurchase = async () => {
    if (!examType || !quantity || !amount) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setIsLoading(true);
    
    // API logic for https://smeapi.com.ng/api/exam/
    // Implementation: POST with Authorization Token and payload {exam_type, quantity, amount}
    
    setTimeout(() => {
      setIsLoading(false);
      Alert.alert("Success", "Exam Pin purchased successfully");
    }, 2000);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Exam Pins Purchase</Text>
      
      <View style={styles.form}>
        <TextInput 
          style={styles.input} 
          placeholder="Exam Type (e.g., WAEC, NECO)" 
          value={examType} 
          onChangeText={setExamType} 
        />
        
        <TextInput 
          style={styles.input} 
          placeholder="Quantity" 
          keyboardType="numeric"
          value={quantity} 
          onChangeText={setQuantity} 
        />
        
        <TextInput 
          style={styles.input} 
          placeholder="Amount to Pay" 
          keyboardType="numeric"
          value={amount} 
          onChangeText={setAmount} 
        />

        <TouchableOpacity 
          style={styles.button} 
          onPress={handlePurchase} 
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>Purchase Pin</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    padding: 20, 
    backgroundColor: '#F8FAFC' 
  },
  title: { 
    fontSize: 22, 
    fontWeight: '700', 
    marginBottom: 20, 
    color: '#1E293B',
    textAlign: 'center'
  },
  form: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  input: {
    backgroundColor: '#F1F5F9',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 16,
    color: '#334155'
  },
  button: {
    backgroundColor: '#8B5CF6', // Matching the purple tone from your screenshot
    padding: 18,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10
  },
  buttonText: { 
    color: '#FFFFFF', 
    fontWeight: '700', 
    fontSize: 16 
  }
});
