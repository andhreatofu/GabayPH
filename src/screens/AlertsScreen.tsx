import React, { useState } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { useOfflineWeather, getWeatherLabel } from '../hooks/useOfflineWeather';

export default function AlertsScreen() {
    const isOnline = useNetworkStatus();
    const { savedState, loading, refresh } = useOfflineWeather(isOnline);
    const [subTab, setSubTab] = useState<'weather' | 'alert'>('weather');

    const today = new Date();
    const dayNumber = today.getDate();
    const dateSubtitle = today.toLocaleDateString('en-US', {
        month: 'long',
        weekday: 'long',
    });

    return (
        <ScrollView style={styles.container}>
            {/* WEATHER / ALERT Toggle Pill */}
            <View style={styles.toggleRow}>
                <TouchableOpacity
                    style={[styles.toggleBtn, subTab === 'weather' && styles.activeToggle]}
                    onPress={() => setSubTab('weather')}
                >
                    <Text style={[styles.toggleText, subTab === 'weather' && styles.activeToggleText]}>
                        WEATHER
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.toggleBtn, subTab === 'alert' && styles.activeToggle]}
                    onPress={() => setSubTab('alert')}
                >
                    <Text style={[styles.toggleText, subTab === 'alert' && styles.activeToggleText]}>
                        ALERT ({savedState?.alerts.length ?? 0})
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Save-State Sync Status Banner */}
            <View style={[styles.syncBanner, !isOnline && styles.offlineBanner]}>
                <Text style={styles.syncText}>
                    {savedState
                        ? `${isOnline ? 'Synced' : 'OFFLINE SAVE STATE'} • Last updated: ${savedState.lastSyncedAt}`
                        : 'No saved data yet. Connect to internet once to cache Makati weather.'}
                </Text>
                {isOnline && (
                    <TouchableOpacity onPress={refresh}>
                        <Text style={styles.refreshLink}>Refresh</Text>
                    </TouchableOpacity>
                )}
            </View>

            {loading && !savedState ? (
                <ActivityIndicator size="large" style={{ marginTop: 40 }} />
            ) : subTab === 'weather' ? (
                /* WEATHER SUB-TAB */
                <View>
                    <View style={styles.dateBox}>
                        <Text style={styles.bigDate}>{dayNumber}</Text>
                        <Text style={styles.subDate}>{dateSubtitle}</Text>
                        {savedState && (
                            <Text style={styles.currentSummary}>
                                Makati Now: {savedState.current.temperature_2m}°C •{' '}
                                {getWeatherLabel(savedState.current.weather_code)} • Wind{' '}
                                {savedState.current.wind_speed_10m} km/h
                            </Text>
                        )}
                    </View>

                    <Text style={styles.sectionTitle}>THIS WEEK'S WEATHER (MAKATI)</Text>

                    {savedState?.daily.time.map((dateStr, idx) => {
                        const d = new Date(dateStr);
                        const label = d.toLocaleDateString('en-US', {
                            day: 'numeric',
                            weekday: 'long',
                        });
                        const condition = getWeatherLabel(savedState.daily.weather_code[idx]);
                        const minT = savedState.daily.temperature_2m_min[idx];
                        const maxT = savedState.daily.temperature_2m_max[idx];

                        return (
                            <View key={dateStr} style={styles.forecastRow}>
                                <Text style={styles.forecastDay}>{label.toUpperCase()}</Text>
                                <Text style={styles.forecastCondition}>
                                    {condition} ({minT}°–{maxT}°C)
                                </Text>
                            </View>
                        );
                    })}
                </View>
            ) : (
                /* ALERT SUB-TAB */
                <View>
                    {savedState?.alerts.map((alert) => (
                        <View key={alert.id} style={styles.alertCard}>
                            <Text style={styles.alertHeader}>{alert.source}</Text>
                            <Text style={styles.alertLevel}>{alert.level}</Text>
                            <Text style={styles.alertBody}>{alert.message}</Text>
                        </View>
                    ))}
                </View>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, backgroundColor: '#fff' },
    toggleRow: { flexDirection: 'row', borderWidth: 1, borderColor: '#ccc', borderRadius: 20, overflow: 'hidden', marginBottom: 12 },
    toggleBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', backgroundColor: '#fff' },
    activeToggle: { backgroundColor: '#333' },
    toggleText: { fontWeight: 'bold', fontSize: 12, color: '#333' },
    activeToggleText: { color: '#fff' },
    syncBanner: { flexDirection: 'row', justifyContent: 'space-between', padding: 8, backgroundColor: '#e8f5e9', borderRadius: 6, marginBottom: 16 },
    offlineBanner: { backgroundColor: '#ffebee' },
    syncText: { fontSize: 11, color: '#333', flex: 1 },
    refreshLink: { fontSize: 11, fontWeight: 'bold', color: '#2e7d32', marginLeft: 8 },
    dateBox: { alignItems: 'center', paddingVertical: 20, borderBottomWidth: 1, borderColor: '#eee', marginBottom: 16 },
    bigDate: { fontSize: 56, fontWeight: '300', color: '#333' },
    subDate: { fontSize: 14, color: '#666', borderWidth: 1, borderColor: '#ccc', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 4 },
    currentSummary: { marginTop: 12, fontSize: 13, fontWeight: '600', color: '#2e7d32' },
    sectionTitle: { fontSize: 14, fontWeight: 'bold', textAlign: 'center', marginBottom: 12 },
    forecastRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, paddingHorizontal: 10, borderWidth: 1, borderColor: '#eee', borderRadius: 6, marginBottom: 8 },
    forecastDay: { fontWeight: 'bold', fontSize: 12 },
    forecastCondition: { fontSize: 12, color: '#555' },
    alertCard: { borderWidth: 1, borderColor: '#ccc', borderRadius: 6, marginBottom: 12, overflow: 'hidden' },
    alertHeader: { backgroundColor: '#558b2f', color: '#fff', fontWeight: 'bold', fontSize: 12, padding: 8 },
    alertLevel: { fontWeight: 'bold', fontSize: 12, color: '#d32f2f', paddingHorizontal: 10, paddingTop: 8 },
    alertBody: { fontSize: 13, color: '#333', padding: 10 },
});