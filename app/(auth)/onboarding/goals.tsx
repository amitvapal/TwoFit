import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useOnboardingStore, type GoalType } from '../../../store/onboarding';

const GOALS: { value: GoalType; label: string; desc: string }[] = [
  { value: 'fat_loss', label: 'Fat loss', desc: 'Lose fat, keep muscle' },
  { value: 'muscle_gain', label: 'Muscle gain', desc: 'Add lean mass' },
  { value: 'recomp', label: 'Recomp', desc: 'Lose fat + build muscle at the same time' },
];

export default function GoalsScreen() {
  const router = useRouter();
  const setGoals = useOnboardingStore((s) => s.setGoals);
  const [goalType, setGoalType] = useState<GoalType | null>(null);
  const [targetWeight, setTargetWeight] = useState('');
  const [deadline, setDeadline] = useState('');

  const canContinue = goalType && targetWeight.length > 0;

  const onContinue = () => {
    if (!goalType) return;
    const tw = parseFloat(targetWeight);
    setGoals({
      goalType,
      targetWeightLbs: Number.isFinite(tw) ? tw : undefined,
      targetDeadline: deadline || undefined,
    });
    router.push('/(auth)/onboarding/schedule');
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerClassName="p-6">
        <Text className="text-3xl font-bold mb-2">Your goal</Text>
        <Text className="text-gray-600 mb-6">What are you optimizing for?</Text>

        {GOALS.map((g) => (
          <Pressable
            key={g.value}
            className={`border rounded-2xl p-4 mb-3 ${goalType === g.value ? 'border-black bg-black' : 'border-gray-300'}`}
            onPress={() => setGoalType(g.value)}
          >
            <Text className={`text-lg font-semibold ${goalType === g.value ? 'text-white' : ''}`}>
              {g.label}
            </Text>
            <Text className={goalType === g.value ? 'text-gray-200' : 'text-gray-600'}>
              {g.desc}
            </Text>
          </Pressable>
        ))}

        <Text className="text-sm font-semibold mb-1 mt-4">Target weight (lbs)</Text>
        <TextInput
          className="border border-gray-300 rounded-lg px-4 py-3 mb-4"
          keyboardType="decimal-pad"
          value={targetWeight}
          onChangeText={setTargetWeight}
        />

        <Text className="text-sm font-semibold mb-1">Target deadline (YYYY-MM-DD)</Text>
        <TextInput
          className="border border-gray-300 rounded-lg px-4 py-3"
          placeholder="2026-12-31"
          autoCapitalize="none"
          value={deadline}
          onChangeText={setDeadline}
        />

        <Pressable
          className={`rounded-lg py-4 mt-8 active:opacity-70 ${canContinue ? 'bg-black' : 'bg-gray-300'}`}
          disabled={!canContinue}
          onPress={onContinue}
        >
          <Text className="text-white text-center font-semibold">Continue</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
