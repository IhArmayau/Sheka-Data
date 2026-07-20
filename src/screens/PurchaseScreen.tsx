import React, { useState, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView, Modal, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

const API_BASE_URL = 'https://iharmayau-shekadata.hf.space';

export default function PurchaseScreen({ navigation, route }) {
  const [phone, setPhone] = useState('');
  const [pin, setPin] = useState(['', '', '', '', '', '']);
  const pinInputs = useRef([]);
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
        { id: '1', cap: '500MB (7 Days)', amount: calculatePrice(255) },
        { id: '2', cap: '1GB (7 Days)', amount: calculatePrice(375) },
        { id: '3', cap: '2GB (7 Days)', amount: calculatePrice(700) },
        { id: '4', cap: '3GB (7 Days)', amount: calculatePrice(980) },
        { id: '6', cap: '1GB (30 Days)', amount: calculatePrice(485) },
        { id: '7', cap: '3GB (30 Days)', amount: calculatePrice(1050) },
        { id: '8', cap: '2GB (30 Days)', amount: calculatePrice(780) },
        { id: '40', cap: '5GB (30 Days)', amount: calculatePrice(1400) },
        { id: '44', cap: '5GB (30 Days)', amount: calculatePrice(1450) },
        { id: '383', cap: '12.5GB (1 Day)', amount: calculatePrice(600) }
      ],
      'Gifting': [], 
      'Corporate': [
        { id: '20', cap: '1GB (1 Day)', amount: calculatePrice(220) },
        { id: '21', cap: '1GB (1 Day)', amount: calculatePrice(240) },
        { id: '41', cap: '2GB (1 Day)', amount: calculatePrice(450) },
        { id: '42', cap: '3GB (1 Day)', amount: calculatePrice(700) },
        { id: '43', cap: '5GB (14 Days)', amount: calculatePrice(1120) }
      ]
    },
    'GLO': {
      'SME': [
        { id: '110', cap: '200MB (14 Days)', amount: calculatePrice(91) },
        { id: '112', cap: '750MB (1 Day)', amount: calculatePrice(206) },
        { id: '113', cap: '1GB (3 Days)', amount: calculatePrice(285) },
        { id: '116', cap: '1GB (1 Day)', amount: calculatePrice(346) },
        { id: '118', cap: '1.5GB (1 Day)', amount: calculatePrice(302) },
        { id: '119', cap: '2GB (1 Day)', amount: calculatePrice(490) },
        { id: '121', cap: '2.5GB (2 Days)', amount: calculatePrice(493) },
        { id: '122', cap: '3GB (3 Days)', amount: calculatePrice(825) },
        { id: '126', cap: '5GB (3 Days)', amount: calculatePrice(1375) }
      ],
      'Gifting': [], 
      'Corporate': [
        { id: '111', cap: '500MB (30 Days)', amount: calculatePrice(202) },
        { id: '117', cap: '1GB (30 Days)', amount: calculatePrice(398) },
        { id: '120', cap: '2GB (30 Days)', amount: calculatePrice(796) },
        { id: '125', cap: '3GB (30 Days)', amount: calculatePrice(1194) },
        { id: '129', cap: '5GB (30 Days)', amount: calculatePrice(1990) },
        { id: '131', cap: '10GB (30 Days)', amount: calculatePrice(2855) },
        { id: '133', cap: '10GB (30 Days)', amount: calculatePrice(3980) },
        { id: '134', cap: '12GB (30 Days)', amount: calculatePrice(3795) },
        { id: '135', cap: '16GB (30 Days)', amount: calculatePrice(4745) },
        { id: '136', cap: '20GB (30 Days)', amount: calculatePrice(5680) }
      ]
    },
    'Airtel': {
      'SME': [
        { id: '60', cap: '75MB (1 Day)', amount: calculatePrice(78) },
        { id: '61', cap: '100MB (1 Day)', amount: calculatePrice(99) },
        { id: '70', cap: '600MB (1 Day)', amount: calculatePrice(225) },
        { id: '71', cap: '1GB (3 Days)', amount: calculatePrice(284) },
        { id: '76', cap: '1.5GB (1 Day)', amount: calculatePrice(438) },
        { id: '79', cap: '2GB (2 Days)', amount: calculatePrice(650) },
        { id: '81', cap: '3GB (2 Days)', amount: calculatePrice(713) }
      ],
      'Gifting': [], 
      'Corporate': [
        { id: '74', cap: '1GB (1 Day)', amount: calculatePrice(315) },
        { id: '80', cap: '2GB (30 Days)', amount: calculatePrice(1405) },
        { id: '85', cap: '3GB (30 Days)', amount: calculatePrice(1875) },
        { id: '87', cap: '4GB (30 Days)', amount: calculatePrice(2345) },
        { id: '91', cap: '8GB (30 Days)', amount: calculatePrice(2830) },
        { id: '94', cap: '10GB (30 Days)', amount: calculatePrice(3100) },
        { id: '96', cap: '13GB (30 Days)', amount: calculatePrice(4715) },
        { id: '100', cap: '18GB (30 Days)', amount: calculatePrice(5670) },
        { id: '102', cap: '25GB (30 Days)', amount: calculatePrice(7565) },
        { id: '104', cap: '35GB (30 Days)', amount: calculatePrice(9875) },
        { id: '106', cap: '60GB (30 Days)', amount: calculatePrice(14850) },
        { id: '108', cap: '100GB (30 Days)', amount: calculatePrice(19900) }
      ]
    },
    '9MOBILE': { 'SME': [], 'Gifting': [], 'Corporate': [] }
  };

  const handlePinChange = (text, index) => {
    let newPin = [...pin];
    newPin[index] = text;
    setPin(newPin);
    if (text.length === 1 && index < 5) pinInputs.current[index + 1]?.focus();
    else if (text === '' && index > 0) pinInputs.current[index - 1]?.focus();
  };

  const handlePurchase = async () => {
    const fullPin = pin.join('');
    if (phone.length < 11) return Alert.alert('Invalid', 'Enter 11-digit number');
    if (fullPin.length !== 6) return Alert.alert('Error', '6-digit PIN is required');
    if (!selectedPlan || !selectedPlan.id) return Alert.alert('Error', 'Please select a valid plan');
    
    // Assign provider based on your setup
    const provider = 'sme'; 

    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/purchase`, {
        user_id: userId,
        network: network.id,
        phone: phone,
        plan_code: selectedPlan.id,
        amount: parseFloat(selectedPlan.amount.replace('₦', '').replace(',', '')),
        pin: fullPin,
        provider: provider
      });
      Alert.alert('Success', 'Purchase successful!');
      setShowConfirm(false);
      setPin(['', '', '', '', '', '']);
    } catch (error) {
      Alert.alert('Error', error.response?.data?.error || 'Transaction failed. Please try again.');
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
            <TouchableOpacity key={n.id} style={[styles.netBtn, network.id === n.id && styles.activeNet]} onPress={() => {setNetwork(n); setDataType('SME')}}>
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
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      <Modal visible={showConfirm} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowConfirm(false)}><Ionicons name="close" size={28} /></TouchableOpacity>
            <Text style={styles.modalTitle}>Confirm {network.name} {selectedPlan?.cap}</Text>
            <View style={styles.pinContainer}>
              {pin.map((digit, index) => (
                <TextInput key={index} ref={(el) => (pinInputs.current[index] = el)} style={styles.pinBox} keyboardType="numeric" maxLength={1} secureTextEntry value={digit} onChangeText={(text) => handlePinChange(text, index)}/>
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
  modalOverlay: {flex:1, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'flex-end'},
  modalContent: {backgroundColor:'#fff', padding:30, borderTopLeftRadius:20, borderTopRightRadius:20, width: '100%'},
  closeBtn: {position: 'absolute', top: 15, right: 15, zIndex: 1},
  modalTitle: {fontSize:18, fontWeight:'bold', textAlign:'center'},
  pinContainer: {flexDirection:'row', justifyContent:'center', marginBottom:20},
  pinBox: {width:45, height:45, borderWidth:1, borderColor:'#ddd', borderRadius:10, textAlign:'center', fontSize:20, marginHorizontal:3},
  confirmBtn: {backgroundColor:'#0D9488', padding:15, borderRadius:10, alignItems:'center'},
  btnText: {color:'#fff', fontWeight:'bold'}
});
