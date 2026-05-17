import { useState } from 'react';
import { View, Text, Pressable, TextInput, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useOnboardingStore } from '../../../store/onboarding';

const DAYS = [
  { idx: 0, label: 'Sun' },
  { idx: 1, label: 'Mon' },
  { idx: 2, label: 'Tue' },
  { idx: 3, label: 'Wed' },
  { idx: 4, label: 'Thu' },
  { idx: 5, label: 'Fri' },
  { idx: 6, label: 'Sat' },
];

interface DayWindow {
  enabled: boolean;
  startTime: string;
  endTime: string;
}

export default function ScheduleScreen() {
  const router = useRouter();
  const setSchedule = useOnboardingStore((s) => s.setSchedule);
  const [windows, setWindows] = useState<Record<number, DayWindow>>(() =>
    Object.fromEntries(
      DAYS.map((d) => [d.idx, { enabled: false, startTime: '17:00', endTime: '19:00' }])
    )
  );

  const toggle = (idx: number) => {
    setWindows((w) => {
      const existing = w[idx];
      if (!existing) return w;
      return { ...w, [idx]: { ...existing, enabled: !existing.enabled } };
    });
  };

  const updateTime = (idx: number, key: 'startTime' | 'endTime', value: string) => {
    setWindows((w) => {
      const existing = w[idx];
      if (!existing) return w;
      return { ...w, [idx]: { ...existing, [key]: value } };
    });
  };

  const onContinue = () => {
    const schedule = DAYS
      .map((d) => ({ day: d.idx, w: windows[d.idx] }))
      .filter((entry): entry is { day: number; w: DayWindow } => !!entry.w?.enabled)
      .map(({ day, w }) => ({
        dayOfWeek: day,
        startTime: w.startTime,
        endTime: w.endTime,
      }));
    setSchedule(schedule);
    router.push('/(auth)/onboarding/gym');
  };

  const anySelected = Object.values(windows).some((w) => w.enabled);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerClassName="p-6">
        <Text className="text-3xl font-bold mb-2">When do you train?</Text>
        <Text className="text-gray-600 mb-6">
          Pick days and a time window per day. You'll need to check in during the window.
        </Text>

        {DAYS.map((d) => {
          const w = windows[d.idx] ?? { enabled: false, startTime: '17:00', endTime: '19:00' };
          return (
            <View key={d.idx} className="border border-gray-200 rounded-2xl p-3 mb-3">
              <Pressable
                className="flex-row items-center justify-between"
                onPress={() => toggle(d.idx)}
              >
                <Text className="text-lg font-semibold">{d.label}</Text>
                <View
                  className={`w-6 h-6 rounded border-2 ${w.enabled ? 'bg-black border-black' : 'border-gray-400'}`}
                />
              </Pressable>
              {w.enabled && (
                <View className="flex-row gap-3 mt-3">
                  <View className="flex-1">
                    <Text className="text-xs text-gray-600 mb-1">Start (HH:MM)</Text>
                    <TextInput
                      className="border border-gray-300 rounded-lg px-3 py-2"
                      value={w.startTime}
                      onChangeText={(v) => updateTime(d.idx, 'startTime', v)}
                    />
                  </View>
                  <View className="flex-1">
                    <Text className="text-xs text-gray-600 mb-1">End (HH:MM)</Text>
                    <TextInput
                      className="border border-gray-300 rounded-lg px-3 py-2"
                      value={w.endTime}
                      onChangeText={(v) => updateTime(d.idx, 'endTime', v)}
                    />
                  </View>
                </View>
              )}
            </View>
          );
        })}

        <Pressable
          className={`rounded-lg py-4 mt-4 active:opacity-70 ${anySelected ? 'bg-black' : 'bg-gray-300'}`}
          disabled={!anySelected}
          onPress={onContinue}
        >
          <Text className="text-white text-center font-semibold">Continue</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}
