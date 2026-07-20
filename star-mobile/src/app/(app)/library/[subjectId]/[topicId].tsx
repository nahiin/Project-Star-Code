import { ActivityIndicator, FlatList, StyleSheet } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useGetContentItemsQuery, type ContentItem } from '@/services/api';
import { Spacing } from '@/constants/theme';

const TYPE_LABEL: Record<ContentItem['type'], string> = {
  video: 'Video',
  document: 'Document',
  test: 'Test',
  live: 'Live',
};

function formatDuration(seconds: number | null) {
  if (!seconds) return null;
  const minutes = Math.round(seconds / 60);
  return `${minutes} min`;
}

export default function ContentItemsScreen() {
  const { topicId, topicName } = useLocalSearchParams<{ topicId: string; topicName?: string }>();
  const { data: items, isLoading, isError } = useGetContentItemsQuery({ topicId });

  return (
    <ThemedView style={styles.flex}>
      <Stack.Screen options={{ title: topicName ?? 'Content' }} />

      {isLoading && (
        <ThemedView style={styles.center}>
          <ActivityIndicator />
        </ThemedView>
      )}

      {!isLoading && isError && (
        <ThemedView style={styles.center}>
          <ThemedText themeColor="danger">Couldn't load content.</ThemedText>
        </ThemedView>
      )}

      {!isLoading && !isError && (!items || items.length === 0) && (
        <ThemedView style={styles.center}>
          <ThemedText themeColor="textSecondary">Nothing published in this topic yet.</ThemedText>
        </ThemedView>
      )}

      {!isLoading && !isError && items && items.length > 0 && (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <ThemedView type="backgroundElement" style={styles.card}>
              <ThemedView style={styles.cardHeader}>
                <ThemedView type="backgroundSelected" style={styles.typeBadge}>
                  <ThemedText type="small">{TYPE_LABEL[item.type]}</ThemedText>
                </ThemedView>
                {formatDuration(item.duration) && (
                  <ThemedText type="small" themeColor="textSecondary">
                    {formatDuration(item.duration)}
                  </ThemedText>
                )}
              </ThemedView>
              <ThemedText type="smallBold">{item.title}</ThemedText>
              {item.description ? (
                <ThemedText type="small" themeColor="textSecondary" numberOfLines={3}>
                  {item.description}
                </ThemedText>
              ) : null}
            </ThemedView>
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
  card: { borderRadius: Spacing.three, padding: Spacing.three, gap: Spacing.one },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  typeBadge: { paddingHorizontal: Spacing.two, paddingVertical: 2, borderRadius: 999, alignSelf: 'flex-start' },
});
