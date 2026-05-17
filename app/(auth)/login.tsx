import { useState } from 'react';
import { View, Text, TextInput, Pressable, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, Link } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { supabase } from '../../lib/supabase';

interface FormValues {
  email: string;
  password: string;
}

export default function LoginScreen() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const { control, handleSubmit, formState: { errors } } = useForm<FormValues>({
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: values.email.trim(),
      password: values.password,
    });
    setSubmitting(false);
    if (error) {
      Alert.alert('Login failed', error.message);
      return;
    }
    if (!data.user?.email_confirmed_at) {
      Alert.alert(
        'Verify your email',
        'Please confirm your email address before continuing. Check your inbox for the verification link.'
      );
      await supabase.auth.signOut();
      return;
    }
    const { data: profile } = await supabase
      .from('users')
      .select('onboarding_completed, ed_screening_passed')
      .eq('id', data.user.id)
      .maybeSingle();

    if (!profile?.ed_screening_passed) {
      router.replace('/(auth)/onboarding/welcome');
      return;
    }
    if (!profile?.onboarding_completed) {
      router.replace('/(auth)/onboarding/welcome');
      return;
    }
    router.replace('/(app)/home');
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView contentContainerClassName="flex-grow p-6 justify-center">
        <Text className="text-3xl font-bold mb-8">Welcome back</Text>

        <Text className="text-sm font-semibold mb-1">Email</Text>
        <Controller
          control={control}
          name="email"
          rules={{ required: 'Email required' }}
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
          rules={{ required: 'Password required' }}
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

        <Pressable
          className="bg-black rounded-lg py-4 mt-8 active:opacity-70"
          disabled={submitting}
          onPress={handleSubmit(onSubmit)}
        >
          <Text className="text-white text-center font-semibold">
            {submitting ? 'Logging in...' : 'Log in'}
          </Text>
        </Pressable>

        <View className="flex-row justify-center mt-6">
          <Text className="text-gray-600">No account? </Text>
          <Link href="/(auth)/signup" className="text-black font-semibold">Sign up</Link>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
