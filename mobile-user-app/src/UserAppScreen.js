import React, { useEffect, useMemo, useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import { io } from 'socket.io-client';
import * as Location from 'expo-location';
import { SOCKET_URL } from './config';

const destinationLocation = {
  latitude: 37.7849,
  longitude: -122.4094
};

export default function UserAppScreen() {
  const [socket, setSocket] = useState(null);
  const [request, setRequest] = useState(null);
  const [userLocation, setUserLocation] = useState({ latitude: 37.7749, longitude: -122.4194 });
  const [courierLocation, setCourierLocation] = useState(null);

  useEffect(() => {
    const client = io(SOCKET_URL);
    setSocket(client);

    client.on('request:created', setRequest);
    client.on('request:updated', setRequest);
    client.on('request:completed', () => {
      setRequest(null);
      setCourierLocation(null);
    });
    client.on('courier:location_updated', ({ location }) => {
      setCourierLocation(location);
    });

    return () => {
      client.disconnect();
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    async function getLocation() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted' || !mounted) {
        return;
      }

      const current = await Location.getCurrentPositionAsync({});
      if (mounted) {
        setUserLocation({
          latitude: current.coords.latitude,
          longitude: current.coords.longitude
        });
      }
    }

    getLocation();

    return () => {
      mounted = false;
    };
  }, []);

  const routePath = useMemo(() => {
    if (!courierLocation) {
      return [userLocation, destinationLocation];
    }

    return [courierLocation, userLocation, destinationLocation];
  }, [courierLocation, userLocation]);

  const onRequestCourier = () => {
    if (!socket) {
      return;
    }

    socket.emit('user:create_request', {
      userId: 'user-1',
      pickupLocation: userLocation,
      destinationLocation,
      groceriesCount: 5
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pazartaxi User</Text>
      <Text style={styles.subtitle}>Request a walking courier to help carry your grocery bags home.</Text>

      <MapView
        style={styles.map}
        initialRegion={{
          latitude: userLocation.latitude,
          longitude: userLocation.longitude,
          latitudeDelta: 0.015,
          longitudeDelta: 0.015
        }}
      >
        <Marker coordinate={userLocation} title="You" pinColor="blue" />
        <Marker coordinate={destinationLocation} title="Home" pinColor="green" />
        {courierLocation ? <Marker coordinate={courierLocation} title="Courier" pinColor="orange" /> : null}
        <Polyline coordinates={routePath} strokeWidth={4} strokeColor="#2d6cdf" />
      </MapView>

      <View style={styles.card}>
        <Text style={styles.statusLabel}>Status</Text>
        <Text style={styles.statusValue}>{request?.status ?? 'No active request'}</Text>
        <Button title="Request Courier" onPress={onRequestCourier} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 12,
    gap: 12
  },
  title: {
    fontSize: 24,
    fontWeight: '700'
  },
  subtitle: {
    color: '#555'
  },
  map: {
    flex: 1,
    borderRadius: 12
  },
  card: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 12,
    gap: 6
  },
  statusLabel: {
    fontWeight: '600',
    color: '#444'
  },
  statusValue: {
    fontSize: 16,
    fontWeight: '700'
  }
});
