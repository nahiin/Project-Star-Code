import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loggedOut } from '@/store/auth-slice';
import { clearStoredToken } from '@/lib/token-storage';
import { useGetProfileQuery, useLogoutMutation } from '@/services/api';
import { Spacing } from '@/constants/theme';

export default function ProfileScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const cachedUser = useAppSelector((state) => state.auth.user);
  const { data: profile } = useGetProfileQuery();
  const [logout] = useLogoutMutation();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const user = profile ?? cachedUser;

  async function handleLogout() {
    setIsSigningOut(true);
    try {
      await logout().unwrap();
    } catch {
      // Even if the server call fails (e.g. offline), still clear local
      // credentials so the person isn't stuck signed in on this device.
    }
    await clearStoredToken();
    dispatch(loggedOut());
  }

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <ThemedView style={styles.content}>
          <ThemedView type="backgroundElement" style={styles.card}>
            <ThemedText type="subtitle">{user?.name ?? 'Your account'}</ThemedText>
            <ThemedText themeColor="textSecondary">{user?.email}</ThemedText>
            {user?.roles && user.roles.length > 0 && (
              <View style={styles.roleRow}>
                {user.roles.map((role) => (
                  <ThemedView key={role} type="backgroundSelected" style={styles.roleBadge}>
                    <ThemedText type="small">{role}</ThemedText>
                  </ThemedView>
                ))}
              </View>
            )}
          </ThemedView>

          <Pressable
            onPress={handleLogout}
            disabled={isSigningOut}
            style={[styles.button, { borderColor: theme.danger }]}>
            {isSigningOut ? (
              <ActivityIndicator color={theme.danger} />
            ) : (
              <ThemedText themeColor="danger" type="smallBold">
                Sign out
              </ThemedText>
            )}
          </Pressable>
        </ThemedView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { flex: 1, padding: Spacing.three, gap: Spacing.three },
  card: { borderRadius: Spacing.three, padding: Spacing.three, gap: Spacing.one },
  roleRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one, marginTop: Spacing.two },
  roleBadge: { paddingHorizontal: Spacing.two, paddingVertical: 4, borderRadius: 999 },
  button: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingVertical: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
