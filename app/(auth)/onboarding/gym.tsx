import { useState } from 'react';
import { View, Text, Pressable, TextInput, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { useOnboardingStore } from '../../../store/onboarding';

const DEFAULT_RADIUS_M = 150;

export default function GymScreen() {
  const router = useRouter();
  const setGym = useOnboardingStore((s) => s.setGym);
  const [name, setName] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [radius, setRadius] = useState(String(DEFAULT_RADIUS_M));
  const [loadingLoc, setLoadingLoc] = useState(false);

  const useCurrentLocation = async () => {
    setLoadingLoc(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'TwoFit needs location to set your gym.');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});
      setLat(loc.coords.latitude.toFixed(6));
      setLng(loc.coords.longitude.toFixed(6));
    } catch (e) {
      Alert.alert('Could not get location', e instanceof Error ? e.message : 'Try again.');
    } finally {
      setLoadingLoc(false);
    }
  };

  const onContinue = () => {
    const latNum = parseFloat(lat);
    const lngNum = parseFloat(lng);
    const radiusNum = parseInt(radius, 10);
    if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) {
      Alert.alert('Location required', 'Set your gym location to continue.');
      return;
    }
    setGym({
      latitude: latNum,
      longitude: lngNum,
      name: name.trim() || undefined,
      radiusMeters: Number.isFinite(radiusNum) ? radiusNum : DEFAULT_RADIUS_M,
    });
    router.push('/(auth)/onboarding/experience');
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerClassName="p-6">
        <Text className="text-3xl font-bold mb-2">Your gym</Text>
        <Text className="text-gray-600 mb-6">
          Set the exact spot. We'll use location to verify your check-ins.
        </Text>

        <Pressable
          className="bg-black rounded-lg py-3 mb-4 active:opacity-70"
          onPress={useCurrentLocation}
          disabled={loadingLoc}
        >
          <Text className="text-white text-center font-semibold">
            {loadingLoc ? 'Getting location...' : 'Use my current location'}
          </Text>
        </Pressable>

        <Text className="text-sm font-semibold mb-1">Gym name (optional)</Text>
        <TextInput
          className="border border-gray-300 rounded-lg px-4 py-3 mb-4"
          value={name}
          onChangeText={setName}
        />

        <View className="flex-row gap-3 mb-4">
          <View className="flex-1">
            <Text className="text-sm font-semibold mb-1">Latitude</Text>
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3"
              keyboardType="decimal-pad"
              value={lat}
              onChangeText={setLat}
            />
          </View>
          <View className="flex-1">
            <Text className="text-sm font-semibold mb-1">Longitude</Text>
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3"
              keyboardType="decimal-pad"
              value={lng}
              onChangeText={setLng}
            />
          </View>
        </View>

        <Text className="text-sm font-semibold mb-1">Check-in radius (meters)</Text>
        <TextInput
          className="border border-gray-300 rounded-lg px-4 py-3"
          keyboardType="number-pad"
          value={radius}
          onChangeText={setRadius}
        />

        <Pressable
          className="bg-black rounded-lg py-4 mt-8 active:opacity-70"
          onPress={onContinue}
        >
          <Text className="text-white text-center font-semibold">Continue</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
