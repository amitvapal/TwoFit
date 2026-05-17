import PostHog from 'posthog-react-native';

let client: PostHog | null = null;

export function initPostHog(): PostHog | null {
  if (client) return client;
  const apiKey = process.env.EXPO_PUBLIC_POSTHOG_KEY;
  if (!apiKey) {
    console.warn('PostHog key not set — skipping init');
    return null;
  }
  client = new PostHog(apiKey, {
    host: 'https://us.i.posthog.com',
  });
  return client;
}

export function getPostHog(): PostHog | null {
  return client;
}
