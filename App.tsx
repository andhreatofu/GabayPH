import React from 'react';
import { View, Text, SafeAreaView, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNetworkStatus } from './src/hooks/useNetworkStatus';

import GuideScreen from './src/screens/GuideScreen';
import MapScreen from './src/screens/MapScreen';
import CallScreen from './src/screens/CallScreen';
import AlertsScreen from './src/screens/AlertsScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  const isOnline = useNetworkStatus();

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.topBar, !isOnline && styles.offlineBar]}>
        <Text style={styles.brand}>GABAYPH — MAKATI</Text>
        <Text style={styles.statusBadge}>
          {isOnline ? 'ONLINE' : 'OFFLINE EMERGENCY MODE'}
        </Text>
      </View>

      <NavigationContainer>
        <Tab.Navigator screenOptions={{ headerShown: false }}>
          <Tab.Screen name="GUIDE" component={GuideScreen} />
          <Tab.Screen name="MAP" component={MapScreen} />
          <Tab.Screen name="CALL" component={CallScreen} />
          <Tab.Screen name="ALERTS" component={AlertsScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, backgroundColor: '#4caf50' },
  offlineBar: { backgroundColor: '#d32f2f' },
  brand: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
  statusBadge: { color: '#fff', fontSize: 11, fontWeight: 'bold', backgroundColor: 'rgba(0,0,0,0.25)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
});