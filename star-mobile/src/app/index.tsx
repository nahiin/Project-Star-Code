import { Redirect } from 'expo-router';

import { useAppSelector } from '@/store/hooks';

/**
 * Root entry point. By the time this mounts, RootLayout has already
 * resolved the stored token (see src/app/_layout.tsx), so this can
 * redirect synchronously without a loading flash.
 */
export default function Index() {
  const token = useAppSelector((state) => state.auth.token);

  return <Redirect href={token ? '/(app)' : '/login'} />;
}
