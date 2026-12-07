import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import guideData from '../data/survivalGuide.json';

type Phase = 'before' | 'during' | 'after';

export default function GuideScreen() {
    const [phase, setPhase] = useState<Phase>('before');

    return (
        <View style={styles.container}>
            <Text style={styles.header}>SURVIVAL GUIDE</Text>

            <View style={styles.tabRow}>
                {(['before', 'during', 'after'] as Phase[]).map((item) => (
                    <TouchableOpacity
                        key={item}
                        style={[styles.tabButton, phase === item && styles.activeTab]}
                        onPress={() => setPhase(item)}
                    >
                        <Text style={[styles.tabText, phase === item && styles.activeTabText]}>
                            {item.toUpperCase()}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <FlatList
                data={guideData[phase]}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>{item.title}</Text>
                        <Text style={styles.cardDetail}>{item.detail}</Text>
                    </View>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, backgroundColor: '#fff' },
    header: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginBottom: 12 },
    tabRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
    tabButton: { flex: 1, padding: 10, borderWidth: 1, borderColor: '#ccc', borderRadius: 6, alignItems: 'center' },
    activeTab: { backgroundColor: '#333', borderColor: '#333' },
    tabText: { fontWeight: '600', color: '#333' },
    activeTabText: { color: '#fff' },
    card: { padding: 12, borderWidth: 1, borderColor: '#ddd', borderRadius: 6, marginBottom: 10 },
    cardTitle: { fontWeight: 'bold', fontSize: 15, marginBottom: 4 },
    cardDetail: { color: '#555', fontSize: 13 },
});