import React from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import CourierAppScreen from './src/CourierAppScreen';

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f6f7fb' }}>
      <StatusBar barStyle="dark-content" />
      <CourierAppScreen />
    </SafeAreaView>
  );
}
