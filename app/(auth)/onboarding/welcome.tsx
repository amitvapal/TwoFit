import { useRef, useState } from 'react';
import { View, Text, Pressable, ScrollView, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

const CARDS = [
  {
    title: 'Anonymous matching',
    body: "You're paired with someone on the same journey. No names, no photos — just the work.",
  },
  {
    title: 'Daily verified workouts',
    body: 'Show up at your gym, on your schedule. Location + time prove it. No fake check-ins.',
  },
  {
    title: 'Reveal at the goal',
    body: "When you hit your target weight, identities unlock. The reward isn't a streak — it's the truth.",
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const [pageWidth, setPageWidth] = useState(0);
  const [index, setIndex] = useState(0);

  const goTo = (i: number) => {
    if (pageWidth <= 0) return;
    scrollRef.current?.scrollTo({ x: i * pageWidth, animated: true });
    setIndex(i);
  };

  const next = () => {
    if (index < CARDS.length - 1) {
      goTo(index + 1);
    } else {
      router.push('/(auth)/onboarding/two-paths');
    }
  };

  const onMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (pageWidth <= 0) return;
    const newIndex = Math.round(e.nativeEvent.contentOffset.x / pageWidth);
    if (newIndex !== index) setIndex(newIndex);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View
        className="flex-1"
        onLayout={(e) => setPageWidth(e.nativeEvent.layout.width)}
      >
        {pageWidth > 0 && (
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onMomentumScrollEnd}
            scrollEventThrottle={16}
          >
            {CARDS.map((card) => (
              <View
                key={card.title}
                style={{ width: pageWidth }}
                className="p-8 justify-center"
              >
                <Text className="text-4xl font-bold mb-4">{card.title}</Text>
                <Text className="text-lg text-gray-700 leading-7">{card.body}</Text>
              </View>
            ))}
          </ScrollView>
        )}
      </View>

      <View className="flex-row justify-center mb-4">
        {CARDS.map((c, i) => (
          <Pressable
            key={c.title}
            onPress={() => goTo(i)}
            className={`h-2 w-2 rounded-full mx-1 ${i === index ? 'bg-black' : 'bg-gray-300'}`}
          />
        ))}
      </View>

      <View className="p-6">
        <Pressable
          className="bg-black rounded-lg py-4 active:opacity-70"
          onPress={next}
        >
          <Text className="text-white text-center font-semibold">
            {index < CARDS.length - 1 ? 'Next' : 'Continue'}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
