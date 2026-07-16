import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';

export default function BankInfoScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.text}>Your Dedicated Bank Account</Text>
      {/* Display user's auto-generated bank details */}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({ container: { flex: 1, padding: 20 }, text: { fontSize: 18 } });
