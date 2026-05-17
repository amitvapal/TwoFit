import { useState } from 'react';
import { View, Text, Pressable, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { supabase } from '../../../lib/supabase';
import { calculateBMR } from '../../../lib/deficit';
import { useOnboardingStore, type ExperienceLevel } from '../../../store/onboarding';

const LEVELS: { value: ExperienceLevel; label: string; desc: string }[] = [
  { value: 'beginner', label: 'Beginner', desc: 'New to lifting, or returning after a long break' },
  { value: 'some', label: 'Some experience', desc: 'A few months to a year of consistent training' },
  { value: 'experienced', label: 'Experienced', desc: 'Years of training, know your way around a barbell' },
];

export default function ExperienceScreen() {
  const router = useRouter();
  const [level, setLevel] = useState<ExperienceLevel | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const state = useOnboardingStore();

  const onFinish = async () => {
    if (!level) return;
    state.setExperience(level);

    const { weightLbs, heightInches } = state.measurements;
    const age = state.age;

    if (!weightLbs || !heightInches || !age) {
      Alert.alert('Missing data', 'Please complete the earlier steps.');
      return;
    }

    const bmr = Math.round(calculateBMR({ weightLbs, heightInches, age }));

    setSubmitting(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setSubmitting(false);
      Alert.alert('Not signed in', 'Please sign in to finish onboarding.');
      router.replace('/(auth)/login');
      return;
    }

    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const { error: userErr } = await supabase.from('users').upsert({
      id: user.id,
      email: user.email,
      age,
      experience_level: level,
      goal_type: state.goals.goalType,
      target_weight_lbs: state.goals.targetWeightLbs,
      starting_weight_lbs: weightLbs,
      height_inches: heightInches,
      bmr_calculated_cal: bmr,
      ed_screening_passed: state.edScreeningPassed,
      onboarding_completed: true,
      timezone,
    });

    if (userErr) {
      setSubmitting(false);
      Alert.alert('Save failed', userErr.message);
      return;
    }

    const m = state.measurements;
    await supabase.from('measurements').insert({
      user_id: user.id,
      recorded_at: new Date().toISOString(),
      weight_lbs: m.weightLbs,
      waist_in: m.waistIn,
      chest_in: m.chestIn,
      hips_in: m.hipsIn,
      arms_in: m.armsIn,
      thighs_in: m.thighsIn,
    });

    if (state.schedule.length > 0) {
      await supabase.from('workout_schedules').insert(
        state.schedule.map((s, i) => ({
          user_id: user.id,
          day_of_week: s.dayOfWeek,
          start_time: s.startTime,
          end_time: s.endTime,
          workout_day: ['A', 'B', 'C'][i % 3],
        }))
      );
    }

    if (state.gym) {
      await supabase.from('gym_locations').insert({
        user_id: user.id,
        name: state.gym.name,
        latitude: state.gym.latitude,
        longitude: state.gym.longitude,
        radius_meters: state.gym.radiusMeters,
        is_primary: true,
      });
    }

    setSubmitting(false);
    state.reset();
    router.replace('/(app)/home');
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerClassName="p-6">
        <Text className="text-3xl font-bold mb-2">Your experience</Text>
        <Text className="text-gray-600 mb-6">So we can match programming to your level.</Text>

        {LEVELS.map((l) => (
          <Pressable
            key={l.value}
            className={`border rounded-2xl p-4 mb-3 ${level === l.value ? 'border-black bg-black' : 'border-gray-300'}`}
            onPress={() => setLevel(l.value)}
          >
            <Text className={`text-lg font-semibold ${level === l.value ? 'text-white' : ''}`}>
              {l.label}
            </Text>
            <Text className={level === l.value ? 'text-gray-200' : 'text-gray-600'}>
              {l.desc}
            </Text>
          </Pressable>
        ))}

        <Pressable
          className={`rounded-lg py-4 mt-8 active:opacity-70 ${level ? 'bg-black' : 'bg-gray-300'}`}
          disabled={!level || submitting}
          onPress={onFinish}
        >
          <Text className="text-white text-center font-semibold">
            {submitting ? 'Saving...' : 'Finish onboarding'}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
