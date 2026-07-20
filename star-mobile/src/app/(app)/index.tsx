import { ActivityIndicator, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useTheme } from '@/hooks/use-theme';
import { useGetDashboardQuery, type DashboardMetric } from '@/services/api';
import { Spacing } from '@/constants/theme';

export default function DashboardScreen() {
  const theme = useTheme();
  const { data, isLoading, isFetching, isError, refetch } = useGetDashboardQuery();

  if (isLoading) {
    return (
      <ThemedView style={styles.center}>
        <ActivityIndicator />
      </ThemedView>
    );
  }

  if (isError || !data) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText themeColor="danger">Couldn't load your dashboard. Pull down to retry.</ThemedText>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.flex}>
      <SafeAreaView style={styles.flex}>
        <FlatList
          data={data.metrics}
          keyExtractor={(item) => item.key}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={isFetching} onRefresh={refetch} tintColor={theme.accent} />}
          ListHeaderComponent={
            <ThemedView style={styles.header}>
              <ThemedText type="title" style={styles.title}>
                {data.greeting.title}
              </ThemedText>
              <ThemedText themeColor="textSecondary">{data.greeting.date}</ThemedText>
              <ThemedView type="backgroundElement" style={styles.statusCard}>
                <ThemedText type="smallBold">{data.greeting.status_title}</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  {data.greeting.status_message}
                </ThemedText>
              </ThemedView>
            </ThemedView>
          }
          renderItem={({ item }) => <MetricCard metric={item} />}
        />
      </SafeAreaView>
    </ThemedView>
  );
}

function MetricCard({ metric }: { metric: DashboardMetric }) {
  const theme = useTheme();
  const isPositive = metric.growth.trim().startsWith('+');

  return (
    <ThemedView type="backgroundElement" style={styles.card}>
      <ThemedText type="small" themeColor="textSecondary">
        {metric.label}
      </ThemedText>
      <ThemedText type="subtitle" style={styles.cardValue}>
        {metric.value}
      </ThemedText>
      <ThemedText type="smallBold" themeColor={isPositive ? 'success' : 'danger'}>
        {metric.growth}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.four },
  list: { padding: Spacing.three, gap: Spacing.three },
  header: { gap: Spacing.one, marginBottom: Spacing.two },
  title: { fontSize: 32, lineHeight: 38 },
  statusCard: { marginTop: Spacing.three, borderRadius: Spacing.three, padding: Spacing.three, gap: 2 },
  row: { gap: Spacing.three },
  card: {
    flex: 1,
    borderRadius: Spacing.three,
    padding: Spacing.three,
    gap: Spacing.one,
    minHeight: 100,
  },
  cardValue: { fontSize: 26, lineHeight: 30 },
});
