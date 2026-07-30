import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export default function SlipPreviewScreen({ route, navigation }) {
  const { slipData, ref, type, title } = route.params || {};
  const [loading, setLoading] = useState(false);

  // Generate HTML layout for the slip based on type
  const generateSlipHTML = () => {
    const data = slipData || {};
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 20px; color: #1E293B; background: #f8fafc; }
            .card { background: white; border-radius: 12px; padding: 24px; border: 1px solid #cbd5e1; max-width: 400px; margin: auto; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
            .header { text-align: center; border-bottom: 2px solid #16a34a; padding-bottom: 12px; margin-bottom: 20px; }
            .header h2 { margin: 0; color: #16a34a; font-size: 18px; text-transform: uppercase; }
            .header p { margin: 4px 0 0; font-size: 12px; color: #64748b; }
            .row { display: flex; justify-content: space-between; margin-bottom: 12px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px; }
            .label { font-size: 12px; color: #64748b; font-weight: bold; text-transform: uppercase; }
            .value { font-size: 14px; color: #0f172a; font-weight: 600; text-align: right; }
            .footer { text-align: center; margin-top: 20px; font-size: 10px; color: #94a3b8; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="header">
              <h2>${title || 'Verification Slip'}</h2>
              <p>Reference: ${ref}</p>
            </div>
            <div class="row">
              <span class="label">Status</span>
              <span class="value" style="color: #16a34a;">Verified Successful</span>
            </div>
            <div class="row">
              <span class="label">Full Name</span>
              <span class="value">${data.fullName || data.name || 'N/A'}</span>
            </div>
            <div class="row">
              <span class="label">Identifier Number</span>
              <span class="value">${data.number || data.nin || data.bvn || data.tin || 'N/A'}</span>
            </div>
            <div class="row">
              <span class="label">Date Issued</span>
              <span class="value">${new Date().toLocaleDateString()}</span>
            </div>
            <div class="footer">
              <p>Generated securely via Verification Service Platform</p>
            </div>
          </div>
        </body>
      </html>
    `;
  };

  const handleDownloadPDF = async () => {
    try {
      setLoading(true);
      const html = generateSlipHTML();
      const { uri } = await Print.printToFileAsync({ html });
      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      } else {
        Alert.alert('Success', 'PDF generated successfully at: ' + uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to generate PDF slip.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Slip Preview</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.previewCard}>
          <View style={styles.badgeContainer}>
            <Ionicons name="checkmark-circle" size={48} color="#16A34A" />
            <Text style={styles.successText}>Verification Successful</Text>
            <Text style={styles.refText}>Ref: {ref}</Text>
          </View>

          <View style={styles.detailsBox}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Service Type</Text>
              <Text style={styles.detailValue}>{title}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Holder Name</Text>
              <Text style={styles.detailValue}>{slipData?.fullName || slipData?.name || 'Verified User'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Number</Text>
              <Text style={styles.detailValue}>{slipData?.number || slipData?.nin || slipData?.bvn || slipData?.tin || '********'}</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.downloadButton} onPress={handleDownloadPDF} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="download-outline" size={20} color="#FFFFFF" style={{ marginRight: 8 }} />
              <Text style={styles.downloadButtonText}>Download / Print Slip (PDF)</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={styles.doneButton} onPress={() => navigation.popToTop()}>
          <Text style={styles.doneButtonText}>Done / Return to Dashboard</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: { flexDirection: 'row', alignItems: 'center', padding: 20 },
  backButton: { padding: 5 },
  headerTitle: { fontSize: 20, fontWeight: '700', color: '#1E293B', marginLeft: 15 },
  content: { padding: 20 },
  previewCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 20, borderWidth: 1, borderColor: '#E2E8F0', marginBottom: 24 },
  badgeContainer: { alignItems: 'center', marginBottom: 20, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', paddingBottom: 20 },
  successText: { fontSize: 18, fontWeight: '700', color: '#16A34A', marginTop: 8 },
  refText: { fontSize: 13, color: '#64748B', marginTop: 4 },
  detailsBox: { gap: 12 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  detailLabel: { fontSize: 14, color: '#64748B', fontWeight: '500' },
  detailValue: { fontSize: 14, color: '#0F172A', fontWeight: '700' },
  downloadButton: { backgroundColor: '#16A34A', flexDirection: 'row', padding: 16, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  downloadButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  doneButton: { backgroundColor: '#E2E8F0', padding: 16, borderRadius: 12, alignItems: 'center' },
  doneButtonText: { color: '#334155', fontSize: 16, fontWeight: '600' }
});
