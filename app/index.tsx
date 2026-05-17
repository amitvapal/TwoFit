import { Redirect } from 'expo-router';
import { useAuthStore } from '../store/auth';

export default function Index() {
  const session = useAuthStore((s) => s.session);
  const initializing = useAuthStore((s) => s.initializing);
  if (initializing) return null;
  return <Redirect href={session ? '/(app)/home' : '/(auth)/login'} />;
}
