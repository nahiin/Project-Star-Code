import { ActivityIndicator, FlatList, Pressable, StyleSheet } from 'react-native';
import { Link, Stack, useLocalSearchParams } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';
import { useGetTopicsQuery } from '@/services/api';
import { Spacing } from '@/constants/theme';

export default function TopicsScreen() {
  const theme = useTheme();
  const { subjectId, subjectName } = useLocalSearchParams<{ subjectId: string; subjectName?: string }>();
  const { data: topics, isLoading, isError } = useGetTopicsQuery({ subjectId });

  return (
    <ThemedView style={styles.flex}>
      <Stack.Screen options={{ title: subjectName ?? 'Topics' }} />

      {isLoading && (
        <ThemedView style={styles.center}>
          <ActivityIndicator />
        </ThemedView>
      )}

      {!isLoading && isError && (
        <ThemedView style={styles.center}>
          <ThemedText themeColor="danger">Couldn't load topics.</ThemedText>
        </ThemedView>
      )}

      {!isLoading && !isError && (!topics || topics.length === 0) && (
        <ThemedView style={styles.center}>
          <ThemedText themeColor="textSecondary">No topics under this subject yet.</ThemedText>
        </ThemedView>
      )}

      {!isLoading && !isError && topics && topics.length > 0 && (
        <FlatList
          data={topics}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <Link
              href={{ pathname: '/(app)/library/[subjectId]/[topicId]', params: { subjectId, topicId: item.id, topicName: item.name } }}
              asChild>
              <Pressable style={[styles.row, { borderColor: theme.border }]}>
                <ThemedView style={styles.rowText}>
                  <ThemedText type="smallBold">{item.name}</ThemedText>
                  {item.description ? (
                    <ThemedText type="small" themeColor="textSecondary" numberOfLines={2}>
                      {item.description}
                    </ThemedText>
                  ) : null}
                </ThemedView>
                <ThemedText themeColor="textSecondary">{'>'}</ThemedText>
              </Pressable>
            </Link>
          )}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.four },
  list: { padding: Spacing.three, gap: Spacing.two },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    gap: Spacing.two,
  },
  rowText: { flex: 1, gap: 2 },
});
