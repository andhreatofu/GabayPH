import { useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import defaultAlerts from '../data/defaultAlerts.json';

const STORAGE_KEY = '@gabayph_makati_save_state_v1';

// Makati City coordinates (14.5547° N, 121.0244° E)
const MAKATI_WEATHER_URL =
    'https://api.open-meteo.com/v1/forecast?latitude=14.5547&longitude=121.0244&current=temperature_2m,precipitation,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=Asia%2FManila&forecast_days=4';

export interface SavedState {
    current: {
        temperature_2m: number;
        precipitation: number;
        wind_speed_10m: number;
        weather_code: number;
    };
    daily: {
        time: string[];
        weather_code: number[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
    };
    alerts: typeof defaultAlerts;
    lastSyncedAt: string;
}

// Convert Open-Meteo WMO weather codes into readable labels
export function getWeatherLabel(code: number): string {
    if (code === 0) return 'Clear Sky';
    if (code <= 3) return 'Partly Cloudy';
    if (code <= 48) return 'Foggy / Overcast';
    if (code <= 67) return 'Rainy';
    if (code <= 82) return 'Heavy Rain Showers';
    if (code >= 95) return 'Thunderstorm / Typhoon';
    return 'Cloudy';
}

export function useOfflineWeather(isOnline: boolean) {
    const [savedState, setSavedState] = useState<SavedState | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [syncError, setSyncError] = useState<string | null>(null);

    const loadFromStorage = useCallback(async () => {
        try {
            const raw = await AsyncStorage.getItem(STORAGE_KEY);
            if (raw) {
                setSavedState(JSON.parse(raw));
            }
        } catch (e) {
            console.warn('Failed to read saved weather state', e);
        }
    }, []);

    const syncData = useCallback(async () => {
        setLoading(true);
        setSyncError(null);

        try {
            // 1. Always load cached state first so UI never flashes blank
            await loadFromStorage();

            // 2. If offline, stop here and rely on the saved state
            if (!isOnline) {
                setLoading(false);
                return;
            }

            // 3. Fetch fresh Makati weather when online
            const response = await fetch(MAKATI_WEATHER_URL);
            if (!response.ok) throw new Error('Weather API error');
            const json = await response.json();

            const newSnapshot: SavedState = {
                current: json.current,
                daily: json.daily,
                alerts: defaultAlerts,
                lastSyncedAt: new Date().toLocaleString('en-PH', {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                }),
            };

            await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newSnapshot));
            setSavedState(newSnapshot);
        } catch (err) {
            setSyncError('Using last saved offline state');
        } finally {
            setLoading(false);
        }
    }, [isOnline, loadFromStorage]);

    useEffect(() => {
        syncData();
    }, [syncData]);

    return { savedState, loading, syncError, refresh: syncData };
}