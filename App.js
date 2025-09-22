import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity, Modal, TextInput, FlatList, Platform, useWindowDimensions } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView, useSafeAreaInsets, SafeAreaProvider } from 'react-native-safe-area-context';
import { useEffect, useRef, useState } from 'react';
import { theme } from './theme';
import { Header } from './components/Header';
import { Button } from './components/Button';
import { Ionicons } from '@expo/vector-icons';
import { useFonts } from '@expo-google-fonts/inter/useFonts';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';

export default function App() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_600SemiBold, Inter_700Bold });
  return (
    <SafeAreaProvider>
      {fontsLoaded ? <Main /> : null}
    </SafeAreaProvider>
  );
}

function Main() {
  const [region, setRegion] = useState({
    latitude: 13.736717,
    longitude: 100.523186,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });
  const [currentLocation, setCurrentLocation] = useState(null);
  const [savingModal, setSavingModal] = useState(false);
  const [placeName, setPlaceName] = useState('');
  const [placeDesc, setPlaceDesc] = useState('');
  const [places, setPlaces] = useState([]);
  const mapRef = useRef(null);
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('@places');
        if (saved) setPlaces(JSON.parse(saved));
      } catch (e) {}
    })();
  }, []);

  // No web Google Maps script to keep it provider-agnostic on native

  useEffect(() => {
    AsyncStorage.setItem('@places', JSON.stringify(places)).catch(() => {});
  }, [places]);

  const requestAndLocate = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return;
    const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const { latitude, longitude } = loc.coords;
    const next = { latitude, longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 };
    setRegion(next);
    setCurrentLocation({ latitude, longitude });
    mapRef.current?.animateToRegion(next, 600);
  };

  const openSaveModal = () => {
    if (!currentLocation) return setSavingModal(false);
    setPlaceName('');
    setPlaceDesc('');
    setSavingModal(true);
  };

  const savePlace = () => {
    if (!currentLocation) return;
    const newPlace = {
      id: Date.now().toString(),
      name: placeName || 'สถานที่ของฉัน',
      description: placeDesc || '',
      latitude: currentLocation.latitude,
      longitude: currentLocation.longitude,
      createdAt: new Date().toISOString(),
    };
    setPlaces([newPlace, ...places]);
    setSavingModal(false);
  };

  const goToPlace = (p) => {
    const next = { latitude: p.latitude, longitude: p.longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 };
    setRegion(next);
    mapRef.current?.animateToRegion(next, 600);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header title="Chawakorn Maps" subtitle="ค้นหาและบันทึกสถานที่ได้อย่างรวดเร็ว" />
      <View style={styles.mapContainer}>
        {Platform.OS === 'web' ? (
          <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', padding: 16 }]}> 
            <Text style={{ textAlign: 'center', color: theme.colors.text }}>
              แผนที่บนเว็บถูกปิดการใช้งาน (ไม่ใช้ Google Maps). โปรดใช้งานบน Android/iOS
            </Text>
          </View>
        ) : (
        <MapView
          ref={mapRef}
          style={StyleSheet.absoluteFill}
          initialRegion={region}
          onRegionChangeComplete={setRegion}
          provider={Platform.OS === 'android' ? undefined : undefined}
        >
          {currentLocation && (
            <Marker coordinate={currentLocation} title="ตำแหน่งปัจจุบัน" pinColor={theme.colors.primary} />
          )}
        </MapView>
        )}
        <View
          style={[
            styles.fabGroup,
            {
              bottom: insets.bottom + 12,
              right: 12,
              flexDirection: isLandscape || width >= 600 ? 'row' : 'column',
            },
          ]}
        >
          <Button
            label="หาตำแหน่ง"
            onPress={requestAndLocate}
            tone="primary"
            icon={<Ionicons name="locate" size={18} color="#fff" />}
          />
          <Button
            label="บันทึกสถานที่"
            onPress={openSaveModal}
            tone="success"
            disabled={!currentLocation}
            icon={<Ionicons name="bookmark" size={18} color="#fff" />}
            style={{ marginTop: isLandscape || width >= 600 ? 0 : 8, marginLeft: isLandscape || width >= 600 ? 8 : 0 }}
          />
        </View>
      </View>

      <View style={[styles.listContainer, { maxHeight: Math.max(200, height * 0.35), paddingBottom: insets.bottom + 8 } ]}>
        <Text style={styles.listTitle}>สถานที่ที่บันทึก</Text>
        <FlatList
          data={places}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text style={styles.empty}>ยังไม่มีสถานที่ที่บันทึก</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.placeItem} onPress={() => goToPlace(item)}>
              <View style={{ flex: 1 }}>
                <Text style={styles.placeName}>{item.name}</Text>
                {!!item.description && <Text style={styles.placeDesc}>{item.description}</Text>}
                <Text style={styles.coords}>{item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      </View>

      <Modal visible={savingModal} animationType="fade" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>บันทึกสถานที่</Text>
            <TextInput
              placeholder="ชื่อสถานที่"
              value={placeName}
              onChangeText={setPlaceName}
              style={styles.input}
              placeholderTextColor={theme.colors.textMuted}
            />
            <TextInput
              placeholder="คำอธิบาย"
              value={placeDesc}
              onChangeText={setPlaceDesc}
              style={[styles.input, { height: 80 } ]}
              placeholderTextColor={theme.colors.textMuted}
              multiline
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={[styles.actionBtn, styles.cancelBtn]} onPress={() => setSavingModal(false)}>
                <Text style={{ color: theme.colors.text }}>ยกเลิก</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, styles.saveBtn]} onPress={savePlace}>
                <Text style={{ color: '#fff' }}>บันทึก</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <StatusBar style="light" />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.bg },
  mapContainer: { flex: 1, borderTopLeftRadius: theme.radius.lg, borderTopRightRadius: theme.radius.lg, overflow: 'hidden', marginHorizontal: 12 },
  fabGroup: {
    position: 'absolute',
    right: 16,
    top: 16,
    gap: 12,
  },
  listContainer: { height: 240, borderTopWidth: StyleSheet.hairlineWidth, borderColor: theme.colors.border, padding: 12 },
  listTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8, color: theme.colors.text, fontFamily: 'Inter_700Bold' },
  empty: { color: theme.colors.textMuted },
  placeItem: { paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: theme.colors.border },
  placeName: { fontWeight: '600', color: theme.colors.text, fontFamily: 'Inter_600SemiBold' },
  placeDesc: { color: theme.colors.textMuted, marginTop: 2, fontFamily: 'Inter_400Regular' },
  coords: { color: theme.colors.textMuted, marginTop: 2, fontSize: 12, fontFamily: 'Inter_400Regular' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: { width: '100%', backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg, padding: 16 },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12, color: theme.colors.text },
  input: { borderWidth: 1, borderColor: theme.colors.border, borderRadius: theme.radius.md, padding: 10, marginBottom: 10, color: theme.colors.text },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 6 },
  actionBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10 },
  cancelBtn: { backgroundColor: '#1F2937' },
  saveBtn: { backgroundColor: theme.colors.success },
});
