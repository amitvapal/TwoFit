import { View, Text, Pressable, Linking, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { supabase } from '../../../lib/supabase';
import { useOnboardingStore } from '../../../store/onboarding';

const NEDA_HELPLINE_URL = 'https://www.nationaleatingdisorders.org/help-support/contact-helpline';

export default function EdScreeningScreen() {
  const router = useRouter();
  const setEdScreeningPassed = useOnboardingStore((s) => s.setEdScreeningPassed);

  const onContinue = () => {
    setEdScreeningPassed(true);
    router.push('/(auth)/onboarding/measurements');
  };

  const onSeekHelp = async () => {
    try {
      await Linking.openURL(NEDA_HELPLINE_URL);
    } catch {
      // best-effort
    }
    Alert.alert(
      'Take care of yourself first',
      "We've signed you out. Please speak with a clinician before tracking calories or weight. You're welcome back anytime.",
      [
        {
          text: 'OK',
          onPress: async () => {
            await supabase.auth.signOut();
            router.replace('/(auth)/login');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerClassName="p-6 flex-grow">
        <Text className="text-3xl font-bold mb-4">Before we go further</Text>
        <Text className="text-base text-gray-700 leading-7 mb-2">
          Have you ever struggled with disordered eating?
        </Text>
        <Text className="text-base text-gray-700 leading-7 mb-8">
          TwoFit tracks weight and calories. That may not be right for you if you have, or are
          recovering from, an eating disorder. Speaking with a clinician first is the right call.
        </Text>

        <Pressable
          className="bg-black rounded-lg py-4 mb-3 active:opacity-70"
          onPress={onContinue}
        >
          <Text className="text-white text-center font-semibold">I'm okay to continue</Text>
        </Pressable>

        <Pressable
          className="border border-gray-300 rounded-lg py-4 active:opacity-70"
          onPress={onSeekHelp}
        >
          <Text className="text-center font-semibold">I'd like to talk to someone</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
