import { View, Text, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/auth';

export default function HomeScreen() {
  const user = useAuthStore((s) => s.user);
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 p-6 justify-center">
        <Text className="text-3xl font-bold mb-4">Welcome, {user?.email ?? 'friend'}.</Text>
        <Text className="text-gray-600 mb-8">Onboarding complete.</Text>
        <Pressable
          className="border border-gray-300 rounded-lg py-3 active:opacity-70"
          onPress={() => supabase.auth.signOut()}
        >
          <Text className="text-center font-semibold">Sign out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
