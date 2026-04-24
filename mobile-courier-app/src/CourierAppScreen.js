import React, { useEffect, useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline } from 'react-native-maps';
import * as Location from 'expo-location';
import { io } from 'socket.io-client';
import { COURIER_ID, SOCKET_URL } from './config';

export default function CourierAppScreen() {
  const [socket, setSocket] = useState(null);
  const [request, setRequest] = useState(null);
  const [courierLocation, setCourierLocation] = useState({ latitude: 37.772, longitude: -122.41 });

  useEffect(() => {
    const client = io(SOCKET_URL);
    setSocket(client);

    client.on('request:created', setRequest);
    client.on('request:updated', setRequest);
    client.on('request:completed', () => setRequest(null));

    client.emit('request:get_state', { courierId: COURIER_ID }, ({ request: active, courierLocation: location }) => {
      if (active) {
        setRequest(active);
      }

      if (location) {
        setCourierLocation(location);
      }
    });

    return () => client.disconnect();
  }, []);

  useEffect(() => {
    let watcher;

    async function watchLocation() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        return;
      }

      watcher = await Location.watchPositionAsync(
        { accuracy: Location.Accuracy.Balanced, timeInterval: 4000, distanceInterval: 5 },
        ({ coords }) => {
          const location = {
            latitude: coords.latitude,
            longitude: coords.longitude
          };
          setCourierLocation(location);
          socket?.emit('courier:location_update', { courierId: COURIER_ID, location });
        }
      );
    }

    watchLocation();

    return () => watcher?.remove();
  }, [socket]);

  const acceptRequest = () => {
    if (!request || !socket) {
      return;
    }

    socket.emit('courier:accept_request', {
      requestId: request.id,
      courierId: COURIER_ID
    });
  };

  const markArrived = () => {
    socket?.emit('request:update_status', { status: 'COURIER_ARRIVED' });
  };

  const completeTrip = () => {
    socket?.emit('request:complete');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pazartaxi Courier</Text>
      <Text style={styles.subtitle}>Accept nearby walking-courier requests and escort users home.</Text>

      <MapView
        style={styles.map}
        initialRegion={{
          latitude: courierLocation.latitude,
          longitude: courierLocation.longitude,
          latitudeDelta: 0.015,
          longitudeDelta: 0.015
        }}
      >
        <Marker coordinate={courierLocation} title="You (Courier)" pinColor="orange" />
        {request?.pickupLocation ? <Marker coordinate={request.pickupLocation} title="Pickup" pinColor="blue" /> : null}
        {request?.destinationLocation ? <Marker coordinate={request.destinationLocation} title="Destination" pinColor="green" /> : null}
        {request?.pickupLocation && request?.destinationLocation ? (
          <Polyline
            coordinates={[courierLocation, request.pickupLocation, request.destinationLocation]}
            strokeWidth={4}
            strokeColor="#ff7a00"
          />
        ) : null}
      </MapView>

      <View style={styles.card}>
        <Text style={styles.statusLabel}>Active Request Status</Text>
        <Text style={styles.statusValue}>{request?.status ?? 'No active request'}</Text>
        <View style={styles.actionGroup}>
          <Button title="Accept Request" onPress={acceptRequest} />
          <Button title="Mark Arrived" onPress={markArrived} />
          <Button title="Complete" onPress={completeTrip} />
        </View>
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
    gap: 8
  },
  statusLabel: {
    fontWeight: '600',
    color: '#444'
  },
  statusValue: {
    fontSize: 16,
    fontWeight: '700'
  },
  actionGroup: {
    gap: 8
  }
});
