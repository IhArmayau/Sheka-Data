import React, { useRef } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';

export default function PinInput({ pin, setPin }: any) {
  const inputs = useRef<any[]>([]);

  const handleTextChange = (text: string, index: number) => {
    const newPin = pin.split('');
    newPin[index] = text;
    setPin(newPin.join(''));

    // Move forward if digit is entered
    if (text && index < 5) {
      inputs.current[index + 1].focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    // Move backward if backspace is pressed on an empty input
    if (e.nativeEvent.key === 'Backspace' && !pin[index] && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  return (
    <View style={styles.container}>
      {[...Array(6)].map((_, index) => (
        <TextInput
          key={index}
          style={[styles.box, pin[index] ? styles.boxFilled : null]}
          maxLength={1}
          keyboardType="numeric"
          secureTextEntry
          value={pin[index] || ''}
          onChangeText={(text) => handleTextChange(text, index)}
          onKeyPress={(e) => handleKeyPress(e, index)}
          ref={(ref) => (inputs.current[index] = ref)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    width: '100%', 
    paddingHorizontal: 20 
  },
  box: {
    width: 45, 
    height: 55, 
    borderWidth: 2, 
    borderColor: '#E2E8F0',
    borderRadius: 12, 
    textAlign: 'center', 
    fontSize: 20, 
    fontWeight: 'bold',
    backgroundColor: '#F8FAFC'
  },
  boxFilled: {
    borderColor: '#0D9488', // Highlight color when digit is present
    backgroundColor: '#FFF'
  }
});
