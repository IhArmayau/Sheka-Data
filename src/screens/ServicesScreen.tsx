import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ServicesScreen({ navigation }) {
  // Define your services here to make them easy to manage
  const services = [
    { label: 'Electricity', icon: 'flash', screen: 'Electricity' },
    { label: 'Exam Pins', icon: 'document-text-outline', screen: 'ExamPins' },
    { label: 'Referrals', icon: 'gift-outline', screen: 'Referrals' },
    { label: 'Support', icon: 'headset-outline', screen: 'Support' },
    { label: 'Settings', icon: 'settings-outline', screen: 'Settings' },
    { label: 'Bank Info', icon: 'card-outline', screen: 'BankInfo' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.title}>All Services</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.grid}>
          {services.map((service, index) => (
            <ServiceItem 
              key={index} 
              label={service.label} 
              icon={service.icon as any} 
              onPress={() => {
                // Check if screen exists before navigating
                if (navigation.getState().routeNames.includes(service.screen)) {
                  navigation.navigate(service.screen);
                } else {
                  console.log(`Screen ${service.screen} not yet implemented.`);
                }
              }} 
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ServiceItem({ label, icon, onPress }) {
  return (
    <TouchableOpacity style={styles.serviceItem} onPress={onPress}>
      <View style={styles.iconContainer}>
        <Ionicons name={icon} size={28} color="#0D9488" />
      </View>
      <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20 },
  backButton: { padding: 5 },
  title: { fontSize: 20, fontWeight: '700', color: '#1E293B', marginLeft: 15 },
  scrollContent: { paddingBottom: 30 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 10,
    marginTop: 10
  },
  serviceItem: {
    width: '33.33%',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 10
  },
  iconContainer: {
    backgroundColor: '#E0F2F1',
    padding: 18,
    borderRadius: 20,
    marginBottom: 10,
    shadowColor: '#0D9488',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2 // Shadow for Android
  },
  label: { fontSize: 13, fontWeight: '600', color: '#475569', textAlign: 'center' }
});
