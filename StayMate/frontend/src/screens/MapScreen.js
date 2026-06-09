import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Text } from 'react-native-paper';
import MapView, { Marker } from 'react-native-maps';
import { GlassCard, Pill, QuickMetric, SectionHeader } from '../components/Premium';
import { useData } from '../context/DataContext';
import { useLocationContext } from '../context/LocationContext';
import { colors, radii } from '../design/theme';
import { currency } from '../utils/location';

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: colors.ink }] },
  { elementType: 'labels.text.fill', stylers: [{ color: colors.text }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: colors.background }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: colors.steel }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: colors.ink }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: colors.charcoal }] }
];

export default function MapScreen({ navigation }) {
  const { rooms } = useData();
  const { coords, detectLocation, district } = useLocationContext();
  const first = rooms.find((room) => room.latitude && room.longitude);
  const region = {
    latitude: coords?.latitude || first?.latitude || -29.3158,
    longitude: coords?.longitude || first?.longitude || 27.4869,
    latitudeDelta: 0.08,
    longitudeDelta: 0.08
  };

  if (!MapView || !Marker) return <ActivityIndicator />;

  return (
    <View style={{ flex: 1 }}>
      <MapView style={{ flex: 1 }} initialRegion={region} showsUserLocation customMapStyle={darkMapStyle}>
        {rooms.map((room, index) => (
          <Marker
            key={room.id}
            coordinate={{ latitude: Number(room.latitude), longitude: Number(room.longitude) }}
            title={room.title}
            description={room.area}
            onCalloutPress={() => navigation.navigate('RoomDetails', { room })}
          >
            <View style={[styles.marker, index === 0 && styles.markerHot]}>
              <Text style={styles.markerText}>{currency(room.price || 0).replace('M ', 'M')}</Text>
            </View>
          </Marker>
        ))}
      </MapView>
      <GlassCard style={styles.topPanel}>
        <SectionHeader eyebrow="Live Map" title="Nearby stays" />
        <View style={styles.metricRow}>
          <QuickMetric icon="home-map-marker" value={rooms.length || 12} label="In view" />
          <QuickMetric icon="navigation-variant" value={district || 'Maseru'} label="Search zone" />
        </View>
      </GlassCard>
      <GlassCard style={styles.panel}>
        <Pill icon="map-marker-radius" label={`${rooms.length || 12} nearby listings`} />
        <Button mode="contained" icon="crosshairs-gps" buttonColor={colors.primaryAccent} textColor={colors.text} onPress={detectLocation}>
          {district || 'My location'}
        </Button>
      </GlassCard>
    </View>
  );
}

const styles = StyleSheet.create({
  topPanel: {
    position: 'absolute',
    left: 16,
    right: 16,
    top: 16,
    padding: 14,
    borderRadius: radii.lg
  },
  metricRow: {
    flexDirection: 'row',
    gap: 10
  },
  marker: {
    minWidth: 58,
    minHeight: 34,
    borderRadius: 17,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primaryAccent,
    borderWidth: 4,
    borderColor: colors.coralSoft
  },
  markerHot: {
    backgroundColor: colors.secondaryAccent
  },
  markerText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '900'
  },
  panel: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 96,
    padding: 12,
    borderRadius: radii.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10
  }
});
