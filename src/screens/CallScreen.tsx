import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Linking, Alert, StyleSheet } from 'react-native';
import hotlines from '../data/hotlines.json';

export default function CallScreen() {
    const handleCall = async (number: string) => {
        const url = `tel:${number}`;
        const supported = await Linking.canOpenURL(url);
        if (supported) {
            await Linking.openURL(url);
        } else {
            Alert.alert('Dialer Unavailable', `Please dial ${number} manually.`);
        }
    };

    const renderRow = (item: { id: string; name: string; number: string }) => (
        <View key={item.id} style={styles.row}>
            <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.number}>{item.number}</Text>
            </View>
            <TouchableOpacity style={styles.callBtn} onPress={() => handleCall(item.number)}>
                <Text style={styles.callText}>CALL</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.header}>EMERGENCY HOTLINES</Text>

            <View style={styles.noticeBox}>
                <Text style={styles.noticeText}>
                    IMPORTANT: Your phone only needs a cellular signal to call emergency services. No Wi-Fi or mobile data is required.
                </Text>
            </View>

            <Text style={styles.sectionTitle}>National Weather & Flood Rescue Hotlines</Text>
            {hotlines.national.map(renderRow)}

            <Text style={styles.sectionTitle}>Makati City Emergency & Flood Rescue</Text>
            {hotlines.makati.map(renderRow)}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, backgroundColor: '#fff' },
    header: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 12 },
    noticeBox: { padding: 10, backgroundColor: '#f2f2f2', borderRadius: 6, marginBottom: 16 },
    noticeText: { fontSize: 12, color: '#333' },
    sectionTitle: { fontSize: 14, fontWeight: 'bold', marginTop: 8, marginBottom: 8 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderColor: '#eee' },
    info: { flex: 1, paddingRight: 10 },
    name: { fontSize: 14, fontWeight: '500' },
    number: { fontSize: 12, color: '#666' },
    callBtn: { backgroundColor: '#2e7d32', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 4 },
    callText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
});