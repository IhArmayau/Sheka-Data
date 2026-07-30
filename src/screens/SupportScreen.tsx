import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, FontAwesome } from '@expo/vector-icons';

export default function SupportScreen({ navigation }: any) {
  const handlePhoneCall = () => {
    const phoneNumber = 'tel:+2348065395103';
    Linking.canOpenURL(phoneNumber)
      .then((supported) => {
        if (supported) {
          return Linking.openURL(phoneNumber);
        } else {
          Alert.alert('Error', 'Phone calls are not supported on this device');
        }
      })
      .catch((err) => console.error('An error occurred', err));
  };

  const handleEmail = () => {
    const emailUrl = 'mailto:habibuarmayau@gmail.com?subject=Support%20Request&body=Hello%2C%20I%20need%20help%20with...';
    Linking.canOpenURL(emailUrl)
      .then((supported) => {
        if (supported) {
          return Linking.openURL(emailUrl);
        } else {
          Alert.alert('Error', 'Email clients are not available');
        }
      })
      .catch((err) => console.error('An error occurred', err));
  };

  const handleWhatsAppChat = () => {
    const whatsappUrl = 'whatsapp://send?phone=2348065395103&text=Hello%2C%20I%20need%20assistance%20with%20my%20account.';
    Linking.canOpenURL(whatsappUrl)
      .then((supported) => {
        if (supported) {
          return Linking.openURL(whatsappUrl);
        } else {
          return Linking.openURL('https://wa.me/2348065395103?text=Hello%2C%20I%20need%20assistance');
        }
      })
      .catch((err) => {
        Alert.alert('Error', 'Unable to open WhatsApp');
        console.error('An error occurred', err);
      });
  };

  const handleWhatsAppGroup = () => {
    const groupUrl = 'https://chat.whatsapp.com/your-group-invite-link'; // Replace with your WhatsApp group link if needed
    Linking.canOpenURL(groupUrl)
      .then((supported) => {
        if (supported) {
          return Linking.openURL(groupUrl);
        } else {
          Alert.alert('Error', 'Unable to open WhatsApp group link');
        }
      })
      .catch((err) => console.error('An error occurred', err));
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      {/* Top Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="chevron-back" size={24} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Customer Support</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.contentContainer}>
        <Text style={styles.subtitle}>
          If you need more information or have any complaints, please contact one of our customer care representatives.
        </Text>

        {/* Phone Number Item */}
        <TouchableOpacity style={styles.supportCard} onPress={handlePhoneCall} activeOpacity={0.8}>
          <View style={styles.cardLeft}>
            <View style={[styles.iconContainer, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="call" size={20} color="#2563EB" />
            </View>
            <View>
              <Text style={styles.cardTitle}>Phone Number</Text>
              <Text style={styles.cardSubtitle}>+234 806 539 5103</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </TouchableOpacity>

        {/* Email Item */}
        <TouchableOpacity style={styles.supportCard} onPress={handleEmail} activeOpacity={0.8}>
          <View style={styles.cardLeft}>
            <View style={[styles.iconContainer, { backgroundColor: '#FEF2F2' }]}>
              <Ionicons name="mail" size={20} color="#DC2626" />
            </View>
            <View>
              <Text style={styles.cardTitle}>Email</Text>
              <Text style={styles.cardSubtitle}>habibuarmayau@gmail.com</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </TouchableOpacity>

        {/* WhatsApp Item */}
        <TouchableOpacity style={styles.supportCard} onPress={handleWhatsAppChat} activeOpacity={0.8}>
          <View style={styles.cardLeft}>
            <View style={[styles.iconContainer, { backgroundColor: '#ECFDF5' }]}>
              <FontAwesome name="whatsapp" size={22} color="#059669" />
            </View>
            <View>
              <Text style={styles.cardTitle}>WhatsApp</Text>
              <Text style={styles.cardSubtitle}>Chat with an agent instantly</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </TouchableOpacity>

        {/* WhatsApp Group Item */}
        <TouchableOpacity style={styles.supportCard} onPress={handleWhatsAppGroup} activeOpacity={0.8}>
          <View style={styles.cardLeft}>
            <View style={[styles.iconContainer, { backgroundColor: '#F0FDF4' }]}>
              <Ionicons name="people" size={20} color="#16A34A" />
            </View>
            <View>
              <Text style={styles.cardTitle}>WhatsApp Group</Text>
              <Text style={styles.cardSubtitle}>Join our community group</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  headerRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 20, 
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9'
  },
  backBtn: { padding: 4 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#0F172A' },
  contentContainer: { padding: 20 },
  subtitle: { fontSize: 14, color: '#64748B', lineHeight: 20, marginBottom: 24, fontWeight: '500' },
  supportCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.02,
    shadowRadius: 2,
    elevation: 1
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center' },
  iconContainer: { width: 42, height: 42, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  cardTitle: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginBottom: 2 },
  cardSubtitle: { fontSize: 12, color: '#64748B', fontWeight: '500' }
});
