import { useState } from 'react';
import { View, Text, TextInput, Pressable, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Link } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { supabase } from '../../lib/supabase';
import { useOnboardingStore } from '../../store/onboarding';

interface FormValues {
  email: string;
  password: string;
  age: string;
}

const MIN_AGE = 18;

export default function SignupScreen() {
  const router = useRouter();
  const setAge = useOnboardingStore((s) => s.setAge);
  const [submitting, setSubmitting] = useState(false);
  const { control, handleSubmit, formState: { errors } } = useForm<FormValues>({
    defaultValues: { email: '', password: '', age: '' },
  });

  const onSubmit = async (values: FormValues) => {
    const ageNum = parseInt(values.age, 10);
    if (Number.isNaN(ageNum) || ageNum < MIN_AGE) {
      Alert.alert(
        'Age requirement',
        'TwoFit is only available to users 18 and older.'
      );
      return;
    }
    setSubmitting(true);
    const { data, error } = await supabase.auth.signUp({
      email: values.email.trim(),
      password: values.password,
    });
    setSubmitting(false);
    if (error) {
      Alert.alert('Signup failed', error.message);
      return;
    }
    setAge(ageNum);
    if (data.session) {
      router.replace('/(auth)/onboarding/welcome');
    } else {
      Alert.alert(
        'Check your email',
        'We sent a verification link. Verify your email, then sign in to continue.',
        [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }]
      );
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerClassName="flex-grow p-6 justify-center">
        <Text className="text-3xl font-bold mb-2">Create your account</Text>
        <Text className="text-gray-600 mb-8">You must be 18+ to use TwoFit.</Text>

        <Text className="text-sm font-semibold mb-1">Email</Text>
        <Controller
          control={control}
          name="email"
          rules={{ required: 'Email required', pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' } }}
          render={({ field: { onChange, value } }) => (
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3 mb-1"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              value={value}
              onChangeText={onChange}
            />
          )}
        />
        {errors.email && <Text className="text-red-600 text-xs mb-2">{errors.email.message}</Text>}

        <Text className="text-sm font-semibold mb-1 mt-4">Password</Text>
        <Controller
          control={control}
          name="password"
          rules={{ required: 'Password required', minLength: { value: 8, message: 'Min 8 characters' } }}
          render={({ field: { onChange, value } }) => (
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3 mb-1"
              secureTextEntry
              value={value}
              onChangeText={onChange}
            />
          )}
        />
        {errors.password && <Text className="text-red-600 text-xs mb-2">{errors.password.message}</Text>}

        <Text className="text-sm font-semibold mb-1 mt-4">Age</Text>
        <Controller
          control={control}
          name="age"
          rules={{ required: 'Age required' }}
          render={({ field: { onChange, value } }) => (
            <TextInput
              className="border border-gray-300 rounded-lg px-4 py-3 mb-1"
              keyboardType="number-pad"
              value={value}
              onChangeText={onChange}
              maxLength={3}
            />
          )}
        />
        {errors.age && <Text className="text-red-600 text-xs mb-2">{errors.age.message}</Text>}

        <Pressable
          className="bg-black rounded-lg py-4 mt-8 active:opacity-70"
          disabled={submitting}
          onPress={handleSubmit(onSubmit)}
        >
          <Text className="text-white text-center font-semibold">
            {submitting ? 'Creating account...' : 'Sign up'}
          </Text>
        </Pressable>

        <View className="flex-row justify-center mt-6">
          <Text className="text-gray-600">Already have an account? </Text>
          <Link href="/(auth)/login" className="text-black font-semibold">Log in</Link>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
