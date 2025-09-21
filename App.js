import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TextInput, Button, Pressable, ActivityIndicator, KeyboardAvoidingView, SafeAreaView, Platform } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useState, useEffect } from 'react';
import * as Location from 'expo-location';


export default function App() {
  const [location, setLocation] = useState(null);
  const [region, setRegion] = useState(null)
  const [address, setAddress] = useState("");

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync({ accuracy: Location.Accuracy.High });
      if (status !== 'granted') {
        console.log('Permission to access location was denied');
        return;
      }

      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High,});
      setLocation({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
      });
      console.log(pos);
      setRegion({
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude,
        latitudeDelta: 0.0122,
        longitudeDelta: 0.0021,
      })
    })();
  }, []);

  if (!region || !location) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator />
        <Text>Locating…</Text>
      </View>
    );
  }

  const handleSearch = async () => {
    const result = await Location.geocodeAsync(address);
    if (result.length > 0) {
      const { latitude, longitude } = result[0];
      setLocation({ latitude, longitude }); 
      setRegion({
        latitude,
        longitude,
        latitudeDelta: 0.0072,
        longitudeDelta: 0.0051,
      });
    } else {
      console.log("Address not found");
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <View style={styles.container}>
          <MapView
            style={{ width: '100%', height: '80%' }}
            region={region}
            onRegionChangeComplete={setRegion}
          >
            <Marker
              coordinate={ location }
              title={address || "Selected Location"}
            />
          </MapView>
          <View style={styles.inputBar}>
            <TextInput
              placeholder='Enter address'
              value={address}
              onChangeText={text => setAddress(text)}
              style={{ margin: 5, padding: 5, borderBottomWidth: 1, borderBottomColor: 'gray' }}
            />
            <Pressable style={{backgroundColor: 'blue', padding: 10, alignItems: 'center'}} onPress={() => {
              handleSearch();
            }}><Text style={{ alignContent: 'center', color: 'white',  }}>Search</Text></Pressable>
          </View>
          <StatusBar style="auto" />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  mapContainer: { flex: 1 }, // map fills available space
  inputBar: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#fff',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#ddd',
  },
  input: {
    height: 40,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    paddingHorizontal: 10,
    marginBottom: 8,
  },
});
