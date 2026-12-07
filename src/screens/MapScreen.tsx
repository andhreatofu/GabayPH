import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import {
    Map,
    Camera,
    GeoJSONSource,
    Layer,
    OfflineManager,
} from '@maplibre/maplibre-react-native';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import evacuationData from '../data/makatiEvacuation.json';
import floodZoneData from '../data/makatiFloodZones.json';

const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';

// Makati City Bounding Box: [west, south, east, north]
const MAKATI_BOUNDS: [number, number, number, number] = [
    120.995, 14.525, 121.065, 14.575,
];
const MAKATI_CENTER: [number, number] = [121.0244, 14.5547];

export default function MapScreen() {
    const isOnline = useNetworkStatus();
    const [searchQuery, setSearchQuery] = useState('');
    const [cameraCenter, setCameraCenter] = useState<[number, number]>(MAKATI_CENTER);
    const [cameraZoom, setCameraZoom] = useState<number>(13);
    const [offlineStatus, setOfflineStatus] = useState<string>('Checking offline map...');
    const [selectedCenter, setSelectedCenter] = useState<any>(null);

    useEffect(() => {
        const initOfflineMap = async () => {
            try {
                const packs = await OfflineManager.getPacks();
                if (packs && packs.length > 0) {
                    setOfflineStatus('Offline Map Ready (Makati Cached)');
                    return;
                }

                if (!isOnline) {
                    setOfflineStatus('No cached map yet — connect online once to download Makati');
                    return;
                }

                setOfflineStatus('Downloading Makati offline tiles...');
                await OfflineManager.createPack(
                    {
                        mapStyle: MAP_STYLE_URL,
                        minZoom: 11,
                        maxZoom: 15,
                        bounds: MAKATI_BOUNDS,
                        metadata: { city: 'Makati' },
                    },
                    (_pack, status) => {
                        if (status.state === 'complete') {
                            setOfflineStatus('Offline Map Ready (Makati Cached)');
                        } else {
                            const pct = Math.round(status.percentage || 0);
                            setOfflineStatus(`Caching Makati Map: ${pct}%`);
                        }
                    },
                    (_pack, err) => {
                        console.warn('Offline pack error:', err);
                        setOfflineStatus('Map cache paused');
                    }
                );
            } catch (e) {
                console.warn('OfflineManager init error:', e);
            }
        };

        initOfflineMap();
    }, [isOnline]);

    const filteredCenters = evacuationData.features.filter(
        (f) =>
            f.properties.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            f.properties.barangay.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const focusOnCenter = (feature: any) => {
        setSelectedCenter(feature.properties);
        setCameraCenter(feature.geometry.coordinates as [number, number]);
        setCameraZoom(15.5);
        setSearchQuery('');
    };

    return (
        <View style={styles.container}>
            {/* Search Bar Overlay */}
            <View style={styles.searchContainer}>
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search Makati barangay or evacuation center..."
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />
                {searchQuery.length > 0 && (
                    <View style={styles.dropdown}>
                        {filteredCenters.length === 0 ? (
                            <Text style={styles.dropdownItem}>No matching Makati center</Text>
                        ) : (
                            filteredCenters.map((item) => (
                                <TouchableOpacity
                                    key={item.properties.id}
                                    style={styles.dropdownItem}
                                    onPress={() => focusOnCenter(item)}
                                >
                                    <Text style={styles.dropdownTitle}>{item.properties.name}</Text>
                                    <Text style={styles.dropdownSub}>Brgy. {item.properties.barangay}</Text>
                                </TouchableOpacity>
                            ))
                        )}
                    </View>
                )}
            </View>

            {/* Offline Tile Status Pill */}
            <View style={styles.cachePill}>
                <Text style={styles.cacheText}>{offlineStatus}</Text>
            </View>

            {/* MapLibre v11 Map */}
            <Map style={styles.map} mapStyle={MAP_STYLE_URL}>
                <Camera
                    center={cameraCenter}
                    zoom={cameraZoom}
                    duration={500}
                />

                {/* Layer 1: Flood-Prone Polygons */}
                <GeoJSONSource id="makati-floods" data={floodZoneData as any}>
                    <Layer
                        type="fill"
                        id="flood-fill"
                        paint={{
                            'fill-color': [
                                'match',
                                ['get', 'riskLevel'],
                                'HIGH',
                                'rgba(211, 47, 47, 0.45)',
                                'MEDIUM',
                                'rgba(245, 124, 0, 0.40)',
                                'rgba(251, 192, 45, 0.35)',
                            ],
                            'fill-outline-color': '#b71c1c',
                        }}
                    />
                </GeoJSONSource>

                {/* Layer 2: Evacuation Center Pins */}
                <GeoJSONSource
                    id="makati-evacuation"
                    data={evacuationData as any}
                    onPress={(e) => {
                        const feature = e.nativeEvent?.features?.[0];
                        if (feature?.properties) {
                            setSelectedCenter(feature.properties);
                        }
                    }}
                >
                    <Layer
                        type="circle"
                        id="evac-circles"
                        paint={{
                            'circle-radius': 9,
                            'circle-color': '#2e7d32',
                            'circle-stroke-width': 2,
                            'circle-stroke-color': '#ffffff',
                        }}
                    />
                </GeoJSONSource>
            </Map>

            {/* Legend & Selected Center Info Card */}
            <View style={styles.bottomCard}>
                {selectedCenter ? (
                    <View>
                        <View style={styles.cardHeader}>
                            <Text style={styles.cardTitle}>{selectedCenter.name}</Text>
                            <TouchableOpacity onPress={() => setSelectedCenter(null)}>
                                <Text style={styles.closeBtn}>✕</Text>
                            </TouchableOpacity>
                        </View>
                        <Text style={styles.cardDetail}>Barangay: {selectedCenter.barangay}</Text>
                        <Text style={styles.cardDetail}>{selectedCenter.address}</Text>
                        <Text style={styles.cardCap}>Capacity: {selectedCenter.capacity}</Text>
                    </View>
                ) : (
                    <View style={styles.legendRow}>
                        <Text style={styles.legendItem}>🟢 Evacuation Center (Tap pin)</Text>
                        <Text style={styles.legendItem}>🟥 High Flood Zone</Text>
                        <Text style={styles.legendItem}>🟧 Med Flood Zone</Text>
                    </View>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    map: { flex: 1 },
    searchContainer: {
        position: 'absolute',
        top: 12,
        left: 12,
        right: 12,
        zIndex: 10,
    },
    searchInput: {
        backgroundColor: '#fff',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ccc',
        fontSize: 13,
    },
    dropdown: {
        backgroundColor: '#fff',
        borderRadius: 8,
        marginTop: 4,
        borderWidth: 1,
        borderColor: '#ddd',
        maxHeight: 180,
    },
    dropdownItem: { padding: 10, borderBottomWidth: 1, borderColor: '#eee' },
    dropdownTitle: { fontWeight: 'bold', fontSize: 13 },
    dropdownSub: { fontSize: 11, color: '#666' },
    cachePill: {
        position: 'absolute',
        top: 62,
        alignSelf: 'center',
        zIndex: 5,
        backgroundColor: 'rgba(0,0,0,0.7)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
    },
    cacheText: { color: '#fff', fontSize: 11 },
    bottomCard: {
        position: 'absolute',
        bottom: 12,
        left: 12,
        right: 12,
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#ccc',
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
    cardTitle: { fontWeight: 'bold', fontSize: 14, color: '#2e7d32' },
    closeBtn: { fontWeight: 'bold', fontSize: 16, paddingHorizontal: 6 },
    cardDetail: { fontSize: 12, color: '#444', marginTop: 2 },
    cardCap: { fontSize: 12, fontWeight: '600', marginTop: 4 },
    legendRow: { flexDirection: 'row', justifyContent: 'space-around' },
    legendItem: { fontSize: 11, fontWeight: '600' },
});