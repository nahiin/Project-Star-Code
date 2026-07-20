import { ActivityIndicator, FlatList, Pressable, StyleSheet } from 'react-native';
import { Link } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';
import { useGetSubjectsQuery } from '@/services/api';
import { Spacing } from '@/constants/theme';

export default function SubjectsScreen() {
  const theme = useTheme();
  const { data: subjects, isLoading, isError } = useGetSubjectsQuery();

  if (isLoading) {
    return (
      <ThemedView style={styles.center}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  if (isError) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText themeColor="danger">Couldn't load subjects.</ThemedText>
      </ThemedView>
    );
  }

  if (!subjects || subjects.length === 0) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText themeColor="textSecondary">No subjects yet. Check back soon.</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.flex}>
      <FlatList
        data={subjects}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Link href={{ pathname: '/(app)/library/[subjectId]', params: { subjectId: item.id, subjectName: item.name } }} asChild>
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
