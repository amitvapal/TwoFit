import { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

type Path = 'deficit_only' | 'strength';

export default function TwoPathsScreen() {
  const router = useRouter();
  const [path, setPath] = useState<Path | null>(null);

  const onContinue = () => {
    if (!path) return;
    router.push('/(auth)/onboarding/ed-screening');
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerClassName="p-6">
        <Text className="text-3xl font-bold mb-2">Two paths</Text>
        <Text className="text-gray-600 mb-6">
          You'll lose weight either way. What you'll look like at the end is the difference.
        </Text>

        <Pressable
          onPress={() => setPath('deficit_only')}
          className={`rounded-2xl p-5 mb-4 border-2 active:opacity-80 ${
            path === 'deficit_only' ? 'border-black bg-gray-200' : 'border-transparent bg-gray-100'
          }`}
        >
          <Text className="text-xl font-semibold mb-2">Deficit only</Text>
          <Text className="text-gray-700 leading-6">
            Eat less. The scale goes down — but so does the muscle underneath. You end up smaller
            but skinny-fat. Same shape, less of you.
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setPath('strength')}
          className={`rounded-2xl p-5 mb-8 border-2 active:opacity-80 ${
            path === 'strength' ? 'border-white bg-black' : 'border-transparent bg-black'
          }`}
        >
          <Text className="text-xl font-semibold mb-2 text-white">Deficit + strength</Text>
          <Text className="text-gray-200 leading-6">
            Eat in a deficit and train hard. You lose fat, keep the muscle, and end up looking how
            you actually want — not just lighter, but built.
          </Text>
        </Pressable>

        <Pressable
          className={`rounded-lg py-4 active:opacity-70 ${path ? 'bg-black' : 'bg-gray-300'}`}
          disabled={!path}
          onPress={onContinue}
        >
          <Text className="text-white text-center font-semibold">
            {path === 'strength'
              ? "Let's go with strength"
              : path === 'deficit_only'
                ? 'Continue'
                : 'Pick a path to continue'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
