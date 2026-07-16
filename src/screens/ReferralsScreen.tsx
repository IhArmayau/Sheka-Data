import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';

export default function ReferralsScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.text}>Your Referral Link</Text>
      {/* Add logic to display user referral code and invite buttons */}
    </SafeAreaView>
  );
}
const styles = StyleSheet.create({ container: { flex: 1, padding: 20 }, text: { fontSize: 18 } });
