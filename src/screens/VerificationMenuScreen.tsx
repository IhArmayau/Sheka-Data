import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function VerificationMenuScreen({ navigation }) {
  const verificationOptions = [
    { label: 'BVN Verification', icon: 'shield-checkmark-outline', screen: 'VerificationForm', params: { type: 'bvn', title: 'BVN Verifications', subtitle: 'Verify and Print BVN Slips' } },
    { label: 'NIN Verification', icon: 'id-card-outline', screen: 'VerificationForm', params: { type: 'nin', title: 'NIN Verifications', subtitle: 'Verify and Print NIN Slips' } },
    { label: 'TIN / CAC Verification', icon: 'business-outline', screen: 'VerificationForm', params: { type: 'tin', title: 'TIN Verification', subtitle: 'Verify Tax Identification Number' } },
    { label: 'NIN by Phone', icon: 'phone-portrait-outline', screen: 'VerificationForm', params: { type: 'nin_phone', title: 'NIN With Phone Number', subtitle: 'Verify and Print NIN Slips' } },
    { label: 'TIN Registration', icon: 'create-outline', screen: 'VerificationForm', params: { type: 'tin_reg', title: 'TIN Registration', subtitle: 'Register Tax Identification Number' } },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.title}>Verification Services</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>Verification Services</Text>
          <Text style={styles.bannerSubtitle}>NIN, BVN and TIN verification services</Text>
        </View>

        <View style={styles.grid}>
          {verificationOptions.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.card}
              onPress={() => navigation.navigate(item.screen, item.params)}
            >
              <View style={styles.iconContainer}>
                <Ionicons name={item.icon as any} size={28} color="#0D9488" />
              </View>
              <View style={styles.textContainer}>
                <Text style={styles.cardTitle}>{item.label}</Text>
                <Text style={styles.cardSubtitle}>Tap to proceed with verification</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20 },
  backButton: { padding: 5 },
  title: { fontSize: 20, fontWeight: '700', color: '#1E293B', marginLeft: 15 },
  scrollContent: { padding: 20, paddingBottom: 30 },
  banner: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2
  },
  bannerTitle: { fontSize: 18, fontWeight: '800', color: '#0F172A', marginBottom: 4 },
  bannerSubtitle: { fontSize: 13, fontWeight: '600', color: '#16A34A', textAlign: 'center' },
  grid: { gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2
  },
  iconContainer: {
    backgroundColor: '#E0F2F1',
    padding: 14,
    borderRadius: 12,
    marginRight: 15
  },
  textContainer: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#1E293B', marginBottom: 2 },
  cardSubtitle: { fontSize: 12, color: '#64748B' }
});
