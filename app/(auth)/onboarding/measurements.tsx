import { View, Text, TextInput, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { useOnboardingStore } from '../../../store/onboarding';

interface FormValues {
  weightLbs: string;
  heightFt: string;
  heightIn: string;
  waistIn: string;
  chestIn: string;
  hipsIn: string;
  armsIn: string;
  thighsIn: string;
}

function num(v: string): number | undefined {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : undefined;
}

export default function MeasurementsScreen() {
  const router = useRouter();
  const setMeasurements = useOnboardingStore((s) => s.setMeasurements);
  const { control, handleSubmit, formState: { errors } } = useForm<FormValues>({
    defaultValues: {
      weightLbs: '', heightFt: '', heightIn: '',
      waistIn: '', chestIn: '', hipsIn: '', armsIn: '', thighsIn: '',
    },
  });

  const onSubmit = (v: FormValues) => {
    const ft = num(v.heightFt) ?? 0;
    const inch = num(v.heightIn) ?? 0;
    setMeasurements({
      weightLbs: num(v.weightLbs),
      heightInches: ft * 12 + inch,
      waistIn: num(v.waistIn),
      chestIn: num(v.chestIn),
      hipsIn: num(v.hipsIn),
      armsIn: num(v.armsIn),
      thighsIn: num(v.thighsIn),
    });
    router.push('/(auth)/onboarding/goals');
  };

  const field = (
    name: keyof FormValues,
    label: string,
    required = true,
  ) => (
    <View className="mb-3">
      <Text className="text-sm font-semibold mb-1">{label}</Text>
      <Controller
        control={control}
        name={name}
        rules={required ? { required: 'Required' } : {}}
        render={({ field: { onChange, value } }) => (
          <TextInput
            className="border border-gray-300 rounded-lg px-4 py-3"
            keyboardType="decimal-pad"
            value={value}
            onChangeText={onChange}
          />
        )}
      />
      {errors[name] && <Text className="text-red-600 text-xs mt-1">{errors[name]?.message}</Text>}
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerClassName="p-6">
        <Text className="text-3xl font-bold mb-2">Your measurements</Text>
        <Text className="text-gray-600 mb-6">Baseline numbers. You'll update them over time.</Text>

        {field('weightLbs', 'Weight (lbs)')}

        <Text className="text-sm font-semibold mb-1">Height</Text>
        <View className="flex-row gap-3 mb-3">
          <View className="flex-1">
            <Controller
              control={control}
              name="heightFt"
              rules={{ required: true }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3"
                  keyboardType="number-pad"
                  placeholder="ft"
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
          </View>
          <View className="flex-1">
            <Controller
              control={control}
              name="heightIn"
              rules={{ required: true }}
              render={({ field: { onChange, value } }) => (
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3"
                  keyboardType="number-pad"
                  placeholder="in"
                  value={value}
                  onChangeText={onChange}
                />
              )}
            />
          </View>
        </View>

        {field('waistIn', 'Waist (in)')}
        {field('chestIn', 'Chest (in)')}
        {field('hipsIn', 'Hips (in)')}
        {field('armsIn', 'Arms (in, optional)', false)}
        {field('thighsIn', 'Thighs (in, optional)', false)}

        <Pressable
          className="bg-black rounded-lg py-4 mt-6 active:opacity-70"
          onPress={handleSubmit(onSubmit)}
        >
          <Text className="text-white text-center font-semibold">Continue</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
