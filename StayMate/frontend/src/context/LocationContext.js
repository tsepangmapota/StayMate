import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as Location from 'expo-location';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { firestore } from '../config/firebase';
import { inferDistrictFromAddress, RADIUS_OPTIONS_KM } from '../utils/location';

const LocationContext = createContext(null);

export function LocationProvider({ children }) {
  const { user, updateUserProfile } = useAuth();
  const [permission, setPermission] = useState(null);
  const [coords, setCoords] = useState(null);
  const [district, setDistrict] = useState(user?.district || 'Maseru');
  const [area, setArea] = useState(user?.area || '');
  const [radiusKm, setRadiusKm] = useState(10);
  const [manualLocation, setManualLocation] = useState(false);
  const [loadingLocation, setLoadingLocation] = useState(true);

  async function persistLocation(nextDistrict, nextArea, nextCoords) {
    if (!user?.id || String(user.id).startsWith('local-')) return;

    const payload = {
      district: nextDistrict,
      area: nextArea,
      location: {
        district: nextDistrict,
        area: nextArea,
        latitude: nextCoords?.latitude,
        longitude: nextCoords?.longitude
      },
      updatedAt: serverTimestamp()
    };

    await setDoc(doc(firestore, 'users', user.id), payload, { merge: true });
    await updateUserProfile({
      district: nextDistrict,
      area: nextArea,
      location: payload.location
    });
  }

  async function detectLocation() {
    setLoadingLocation(true);
    const { status } = await Location.requestForegroundPermissionsAsync();
    setPermission(status);

    if (status !== 'granted') {
      setLoadingLocation(false);
      return;
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced
    });
    const nextCoords = {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude
    };
    setCoords(nextCoords);

    const profileDistrict = user?.district || user?.location?.district;
    const profileArea = user?.area || user?.location?.area;
    if (profileDistrict && !manualLocation) {
      setDistrict(profileDistrict);
      setArea(profileArea || '');
      setLoadingLocation(false);
      return;
    }

    const [address] = await Location.reverseGeocodeAsync(position.coords);
    const nextDistrict = inferDistrictFromAddress(address);
    const nextArea = address?.street || address?.name || address?.district || '';

    setDistrict(nextDistrict);
    setArea(nextArea);
    setManualLocation(false);
    await persistLocation(nextDistrict, nextArea, nextCoords);
    setLoadingLocation(false);
  }

  async function setManualDistrict(nextDistrict, nextArea = '') {
    setDistrict(nextDistrict);
    setArea(nextArea);
    setManualLocation(true);
    await persistLocation(nextDistrict, nextArea, coords);
  }

  useEffect(() => {
    if (user?.district && !manualLocation) {
      setDistrict(user.district);
      setArea(user.area || '');
      if (user?.location?.latitude && user?.location?.longitude) {
        setCoords({
          latitude: Number(user.location.latitude),
          longitude: Number(user.location.longitude)
        });
      }
      setLoadingLocation(false);
      return;
    }

    detectLocation().catch(() => setLoadingLocation(false));
  }, [user?.id, user?.district, user?.area, user?.location?.latitude, user?.location?.longitude, manualLocation]);

  const value = useMemo(
    () => ({
      permission,
      coords,
      district,
      area,
      radiusKm,
      radiusOptions: RADIUS_OPTIONS_KM,
      manualLocation,
      loadingLocation,
      detectLocation,
      setDistrict: (nextDistrict) => setManualDistrict(nextDistrict, area),
      setArea: (nextArea) => setManualDistrict(district, nextArea),
      setRadiusKm,
      setManualDistrict
    }),
    [permission, coords, district, area, radiusKm, manualLocation, loadingLocation]
  );

  return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
}

export function useLocationContext() {
  return useContext(LocationContext);
}
