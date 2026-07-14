import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView, Modal, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const API_BASE_URL = 'https://sheka-data.onrender.com';

export default function PurchaseScreen({ navigation, route }) {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState(['', '', '', '', '', '']);
  const pinInputs = useRef([]);
  const pinValues = useRef(['', '', '', '', '', '']);
  const [network, setNetwork] = useState({ name: 'MTN', id: 1 });
  const [dataType, setDataType] = useState('SME');
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const userId = route?.params?.userId || '';

  const calculatePrice = (basePrice) => {
    const finalPrice = Math.floor((basePrice * 1.15) / 10) * 10;
    return `₦${finalPrice}`;
  };

  const networks = [
    { name: 'MTN', id: 1 },
    { name: 'GLO', id: 2 },
    { name: '9MOBILE', id: 3 },
    { name: 'Airtel', id: 4 },
  ];

  const planCatalog = {
    'MTN': {
      'SME': [
        { id: '5000', cap: '500MB', amount: calculatePrice(299) },
        { id: '1001', cap: '1GB', amount: calculatePrice(429) },
        { id: '6666', cap: '2GB', amount: calculatePrice(799) },
        { id: '3333', cap: '3GB', amount: calculatePrice(1299) },
        { id: '9999', cap: '5GB', amount: calculatePrice(1799) },
        { id: '7777', cap: '7GB', amount: calculatePrice(2499) },
        { id: '1110', cap: '10GB', amount: calculatePrice(3899) },
        { id: '1515', cap: '15GB', amount: calculatePrice(5690) },
        { id: '424', cap: '20GB', amount: calculatePrice(5999) },
        { id: '3030', cap: '30GB', amount: calculatePrice(8999) },
        { id: '360', cap: '75GB', amount: calculatePrice(18990) }
      ],
      'Gifting': [], 'Corporate': []
    },
    'GLO': {
      'SME': [
        { id: '199', cap: '200MB', amount: calculatePrice(99) },
        { id: '198', cap: '500MB', amount: calculatePrice(199) },
        { id: '194', cap: '1GB', amount: calculatePrice(399) },
        { id: '195', cap: '2GB', amount: calculatePrice(799) },
        { id: '196', cap: '3GB', amount: calculatePrice(1199) },
        { id: '197', cap: '5GB', amount: calculatePrice(1999) },
        { id: '200', cap: '10GB', amount: calculatePrice(3990) }
      ],
      'Gifting': [], 'Corporate': []
    },
    'Airtel': {
      'SME': [
        { id: '163', cap: '500MB', amount: calculatePrice(549) },
        { id: '145', cap: '1GB', amount: calculatePrice(760) },
        { id: '146', cap: '2GB', amount: calculatePrice(1430) },
        { id: '147', cap: '3GB', amount: calculatePrice(2219) },
        { id: '148', cap: '4GB', amount: calculatePrice(2619) },
        { id: '150', cap: '10GB', amount: calculatePrice(3899) },
        { id: '405', cap: '18GB', amount: calculatePrice(6450) },
        { id: '404', cap: '25GB', amount: calculatePrice(8499) }
      ],
      'Gifting': [], 'Corporate': []
    },
    '9MOBILE': { 'SME': [], 'Gifting': [], 'Corporate': [] }
  };

  const handlePinChange = (text, index) => {
    pinValues.current[index] = text;
    let newPin = [...pin];
    newPin[index] = text;
    setPin(newPin);

    if (text !== '' && index < 5) {
      pinInputs.current[index + 1]?.focus();
    } else if (text === '' && index > 0) {
      pinInputs.current[index - 1]?.focus();
    }
  };

  const handlePurchase = async () => {
    const fullPin = pinValues.current.join('');
    
    // Strict Validation
    if (phone.length < 11) return Alert.alert('Invalid', 'Enter 11-digit number');
    if (fullPin.length !== 6) return Alert.alert('Error', '6-digit PIN is required');
    if (!selectedPlan || !selectedPlan.id) return Alert.alert('Error', 'Please select a valid plan');
    if (!network || !network.id) return Alert.alert('Error', 'Network selection error');

    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/purchase`, {
        user_id: userId,
        network: network.id,
        mobile_number: phone,
        plan: selectedPlan.id,
        amount: parseFloat(selectedPlan.amount.replace('₦', '').replace(',', '')),
        Ported_number: true,
        pin: fullPin
      });
      
      Alert.alert('Success', 'Purchase successful!');
      setShowConfirm(false);
      pinValues.current = ['', '', '', '', '', ''];
      setPin(['', '', '', '', '', '']);
    } catch (error) {
      console.log('Backend Error Details:', error.response?.data);
      Alert.alert('Provider Error', error.response?.data?.error || 'Transaction failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Ionicons name="arrow-back" size={24} /></TouchableOpacity>
        <Text style={styles.headerTitle}>Buy Data</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.networkBar}>
          {networks.map((n) => (
            <TouchableOpacity key={n.id} style={[styles.netBtn, network.id === n.id && styles.activeNet]} onPress={() => setNetwork(n)}>
              <Text style={{fontWeight:'bold'}}>{n.name.substring(0,3)}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.typeBar}>
          {['SME', 'Gifting', 'Corporate'].map((type) => (
            <TouchableOpacity key={type} style={[styles.typeTab, dataType === type && styles.activeTab]} onPress={() => setDataType(type)}>
              <Text style={dataType === type ? {color:'#fff', fontWeight:'bold'} : {color:'#666'}}>{type}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput style={styles.input} placeholder="Phone Number" keyboardType="numeric" value={phone} onChangeText={setPhone} maxLength={11} />

        <View style={styles.grid}>
          {planCatalog[network.name]?.[dataType]?.map((p) => (
            <TouchableOpacity key={p.id} style={styles.card} onPress={() => { setSelectedPlan(p); setShowConfirm(true); }}>
              <Text style={styles.cardCap}>{p.cap}</Text>
              <Text style={styles.cardAmount}>{p.amount}</Text>
              <Text style={styles.cardValid}>30 Days</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      <Modal visible={showConfirm} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowConfirm(false)}>
              <Ionicons name="close" size={28} color="#333" />
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Confirm {network.name} {selectedPlan?.cap}</Text>
            <Text style={styles.modalValid}>Enter 6-Digit Transaction PIN</Text>
            <View style={styles.pinContainer}>
              {pin.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={(el) => (pinInputs.current[index] = el)}
                  style={styles.pinBox}
                  keyboardType="numeric"
                  maxLength={1}
                  secureTextEntry
                  value={digit}
                  onChangeText={(text) => handlePinChange(text, index)}
                />
              ))}
            </View>
            <TouchableOpacity style={styles.confirmBtn} onPress={handlePurchase}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Pay {selectedPlan?.amount}</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex:1, backgroundColor:'#fff'},
  header: {flexDirection:'row', padding:20, alignItems:'center'},
  headerTitle: {fontSize:20, fontWeight:'bold', marginLeft:15},
  scroll: {padding:20},
  networkBar: {flexDirection:'row', justifyContent:'space-between', marginBottom:20},
  netBtn: {padding:15, borderRadius:10, backgroundColor:'#f0f0f0', width:'23%', alignItems:'center'},
  activeNet: {backgroundColor:'#0D9488'},
  typeBar: {flexDirection:'row', justifyContent:'center', marginBottom:20},
  typeTab: {padding:10, paddingHorizontal:15, borderRadius:20, backgroundColor:'#f0f0f0', marginHorizontal:5},
  activeTab: {backgroundColor:'#0D9488'},
  input: {backgroundColor:'#f9f9f9', padding:15, borderRadius:10, marginBottom:20, borderWidth:1, borderColor:'#eee'},
  grid: {flexDirection:'row', flexWrap:'wrap', justifyContent:'space-between'},
  card: {width:'48%', backgroundColor:'#fff', padding:20, borderRadius:10, marginBottom:10, borderWidth:1, borderColor:'#eee', alignItems:'center'},
  cardCap: {fontSize:16, fontWeight:'bold'},
  cardAmount: {fontSize:14, color:'#0D9488', fontWeight:'bold'},
  cardValid: {fontSize:10, color:'#888', marginTop:4},
  modalOverlay: {flex:1, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'flex-end'},
  modalContent: {backgroundColor:'#fff', padding:30, borderTopLeftRadius:20, borderTopRightRadius:20, width: '100%'},
  closeBtn: {position: 'absolute', top: 15, right: 15, zIndex: 1},
  modalTitle: {fontSize:18, fontWeight:'bold', textAlign:'center'},
  modalValid: {fontSize:14, color:'#666', textAlign:'center', marginBottom:20},
  pinContainer: {flexDirection:'row', justifyContent:'center', marginBottom:20},
  pinBox: {width:45, height:45, borderWidth:1, borderColor:'#ddd', borderRadius:10, textAlign:'center', fontSize:20, marginHorizontal:3},
  confirmBtn: {backgroundColor:'#0D9488', padding:15, borderRadius:10, alignItems:'center'},
  btnText: {color:'#fff', fontWeight:'bold'}
});
