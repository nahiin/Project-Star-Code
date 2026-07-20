import { Stack } from 'expo-router';

export default function LibraryLayout() {
  return (
    <Stack screenOptions={{ headerShown: true }}>
      <Stack.Screen name="index" options={{ title: 'Library' }} />
      <Stack.Screen name="[subjectId]/index" options={{ title: 'Topics' }} />
      <Stack.Screen name="[subjectId]/[topicId]" options={{ title: 'Content' }} />
    </Stack>
  );
}
