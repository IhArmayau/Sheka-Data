import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { mockApi } from '../mockApi';

export default function ProfileScreen({ navigation, onLogout, route }: { navigation?: any, onLogout: () => void, route?: any }) {
  const userId = route?.params?.userId || '';

  const [user, setUser] = useState({
    name: 'Loading...',
    phone: userId || 'Loading...'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
  }, [userId]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const response: any = await mockApi.get(`/api/user/profile`, { params: { user_id: userId } });
      const userData = response?.data || response;

      if (userData) {
        setUser({
          name: userData.name || userData.fullName || userData.username || 'User',
          phone: userData.phone || userData.user_id || userId || 'No phone number'
        });
      }
    } catch (error: any) {
      console.log('Failed to fetch user profile:', error);
      setUser({
        name: 'Failed to load profile',
        phone: userId || 'Please check connection'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => {
          console.log('User logged out');
          if (onLogout) onLogout();
        }
      }
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Profile</Text>

      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          <Ionicons name="person" size={40} color="#FFFFFF" />
        </View>
        {loading ? (
          <ActivityIndicator size="small" color="#1E293B" style={{ marginTop: 15 }} />
        ) : (
          <>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userPhone}>{user.phone}</Text>
          </>
        )}
      </View>

      <View style={styles.menuContainer}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation?.navigate('AccountSettings', { userId })}
        >
          <View style={styles.menuLeft}>
            <Ionicons name="settings-outline" size={22} color="#475569" />
            <Text style={styles.menuText}>Account Settings</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={() => navigation?.navigate('Security', { userId })}
        >
          <View style={styles.menuLeft}>
            <Ionicons name="shield-checkmark-outline" size={22} color="#475569" />
            <Text style={styles.menuText}>Security</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#E11D48" />
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', padding: 20 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 20, color: '#1E293B' },
  profileHeader: { alignItems: 'center', marginBottom: 30, marginTop: 10 },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center'
  },
  userName: { fontSize: 20, fontWeight: '800', marginTop: 15, color: '#1E293B' },
  userPhone: { color: '#64748B', marginTop: 5, fontSize: 14 },
  menuContainer: { marginTop: 10 },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  menuLeft: { flexDirection: 'row', alignItems: 'center' },
  menuText: { fontSize: 16, fontWeight: '600', color: '#1E293B', marginLeft: 12 },
  logoutBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30
  },
  logoutText: { color: '#E11D48', fontWeight: '700', fontSize: 16, marginLeft: 8 }
});
