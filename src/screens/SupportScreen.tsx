import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';

export default function SupportScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.text}>Contact Customer Support</Text>
      {/* Add WhatsApp or Email links here */}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({ container: { flex: 1, padding: 20 }, text: { fontSize: 18 } });
