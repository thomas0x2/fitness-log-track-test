import React from "react";
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

const { width } = Dimensions.get("window");

export default function ProgressScreen() {
  const stats = useQuery(api.workouts.getRecentStats);
  const workouts = useQuery(api.workouts.list);

  if (stats === undefined || workouts === undefined) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Calculate weekly progress
  const now = Date.now();
  const oneWeekAgo = now - 7 * 24 * 60 * 60 * 1000;
  const twoWeeksAgo = now - 14 * 24 * 60 * 60 * 1000;

  const thisWeekWorkouts = workouts.filter(w => w.date >= oneWeekAgo);
  const lastWeekWorkouts = workouts.filter(w => w.date >= twoWeeksAgo && w.date < oneWeekAgo);

  const thisWeekWeight = thisWeekWorkouts.reduce((sum, w) => sum + w.totalWeight, 0);
  const lastWeekWeight = lastWeekWorkouts.reduce((sum, w) => sum + w.totalWeight, 0);

  const weightChange = thisWeekWeight - lastWeekWeight;
  const weightChangePercent = lastWeekWeight > 0 ? ((weightChange / lastWeekWeight) * 100) : 0;

  // Calculate monthly data for chart
  const monthlyData = [];
  for (let i = 6; i >= 0; i--) {
    const weekStart = now - (i * 7 * 24 * 60 * 60 * 1000);
    const weekEnd = now - ((i - 1) * 7 * 24 * 60 * 60 * 1000);
    const weekWorkouts = workouts.filter(w => w.date >= weekStart && w.date < weekEnd);
    const weekWeight = weekWorkouts.reduce((sum, w) => sum + w.totalWeight, 0);
    monthlyData.push(weekWeight);
  }

  const maxWeight = Math.max(...monthlyData, 1);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>PROGRESS</Text>
          <Text style={styles.subtitle}>TRACK YOUR GAINS</Text>
        </View>

        {/* Weekly Summary */}
        <View style={styles.summaryCard}>
          <Text style={styles.cardTitle}>THIS WEEK</Text>
          <View style={styles.summaryStats}>
            <View style={styles.summaryStat}>
              <Text style={styles.summaryNumber}>{thisWeekWorkouts.length}</Text>
              <Text style={styles.summaryLabel}>Workouts</Text>
            </View>
            <View style={styles.summaryStat}>
              <Text style={styles.summaryNumber}>{Math.round(thisWeekWeight)}</Text>
              <Text style={styles.summaryLabel}>Lbs Lifted</Text>
            </View>
            <View style={styles.summaryStat}>
              <Text style={[
                styles.summaryNumber,
                weightChange >= 0 ? styles.positiveChange : styles.negativeChange
              ]}>
                {weightChange >= 0 ? '+' : ''}{Math.round(weightChangePercent)}%
              </Text>
              <Text style={styles.summaryLabel}>vs Last Week</Text>
            </View>
          </View>
        </View>

        {/* Progress Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.cardTitle}>7-WEEK VOLUME</Text>
          <View style={styles.chart}>
            {monthlyData.map((weight, index) => {
              const height = maxWeight > 0 ? (weight / maxWeight) * 120 : 0;
              return (
                <View key={index} style={styles.chartColumn}>
                  <View style={styles.chartBarContainer}>
                    <View style={[styles.chartBar, { height }]} />
                  </View>
                  <Text style={styles.chartLabel}>W{index + 1}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Achievement Cards */}
        <View style={styles.achievementsSection}>
          <Text style={styles.sectionTitle}>ACHIEVEMENTS</Text>
          
          <View style={styles.achievementCard}>
            <View style={styles.achievementIcon}>
              <Ionicons name="trophy" size={24} color="#FFD700" />
            </View>
            <View style={styles.achievementContent}>
              <Text style={styles.achievementTitle}>Consistency King</Text>
              <Text style={styles.achievementDescription}>
                {stats.completionRate}% workout completion rate
              </Text>
            </View>
          </View>

          <View style={styles.achievementCard}>
            <View style={styles.achievementIcon}>
              <Ionicons name="flame" size={24} color="#FF6B35" />
            </View>
            <View style={styles.achievementContent}>
              <Text style={styles.achievementTitle}>Volume Beast</Text>
              <Text style={styles.achievementDescription}>
                {Math.round(stats.totalWeight)} lbs total lifted
              </Text>
            </View>
          </View>

          <View style={styles.achievementCard}>
            <View style={styles.achievementIcon}>
              <Ionicons name="time" size={24} color="#22C55E" />
            </View>
            <View style={styles.achievementContent}>
              <Text style={styles.achievementTitle}>Time Warrior</Text>
              <Text style={styles.achievementDescription}>
                {stats.avgDuration} min average workout
              </Text>
            </View>
          </View>
        </View>

        {/* Personal Records */}
        <View style={styles.recordsSection}>
          <Text style={styles.sectionTitle}>PERSONAL RECORDS</Text>
          
          {workouts.length === 0 ? (
            <View style={styles.emptyRecords}>
              <Ionicons name="medal-outline" size={48} color="#9CA3AF" />
              <Text style={styles.emptyRecordsText}>No records yet</Text>
              <Text style={styles.emptyRecordsSubtext}>
                Complete workouts to start tracking your PRs
              </Text>
            </View>
          ) : (
            <View style={styles.recordsList}>
              <View style={styles.recordItem}>
                <Text style={styles.recordExercise}>Best Single Workout</Text>
                <Text style={styles.recordValue}>
                  {Math.round(Math.max(...workouts.map(w => w.totalWeight)))} lbs
                </Text>
              </View>
              <View style={styles.recordItem}>
                <Text style={styles.recordExercise}>Longest Session</Text>
                <Text style={styles.recordValue}>
                  {Math.max(...workouts.map(w => w.duration))} min
                </Text>
              </View>
              <View style={styles.recordItem}>
                <Text style={styles.recordExercise}>Most Exercises</Text>
                <Text style={styles.recordValue}>
                  {Math.max(...workouts.map(w => w.exerciseCount))} exercises
                </Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#1E40AF",
    fontSize: 18,
    fontWeight: "bold",
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: "900",
    color: "#1E40AF",
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
    letterSpacing: 1,
    marginTop: 4,
  },
  summaryCard: {
    backgroundColor: "#F8FAFC",
    marginHorizontal: 24,
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: "#1A1A1A",
    letterSpacing: 1,
    marginBottom: 20,
  },
  summaryStats: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  summaryStat: {
    alignItems: "center",
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: "900",
    color: "#1E40AF",
  },
  summaryLabel: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
  },
  positiveChange: {
    color: "#22C55E",
  },
  negativeChange: {
    color: "#EF4444",
  },
  chartCard: {
    backgroundColor: "#F8FAFC",
    marginHorizontal: 24,
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  chart: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 140,
  },
  chartColumn: {
    flex: 1,
    alignItems: "center",
  },
  chartBarContainer: {
    height: 120,
    justifyContent: "flex-end",
    width: 20,
  },
  chartBar: {
    backgroundColor: "#1E40AF",
    width: 20,
    borderRadius: 10,
    minHeight: 4,
  },
  chartLabel: {
    fontSize: 10,
    color: "#6B7280",
    marginTop: 8,
    fontWeight: "600",
  },
  achievementsSection: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#1A1A1A",
    letterSpacing: 1,
    marginBottom: 16,
  },
  achievementCard: {
    flexDirection: "row",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  achievementIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  achievementContent: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 4,
  },
  achievementDescription: {
    fontSize: 12,
    color: "#6B7280",
  },
  recordsSection: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  emptyRecords: {
    alignItems: "center",
    paddingVertical: 40,
  },
  emptyRecordsText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1A1A1A",
    marginTop: 16,
  },
  emptyRecordsSubtext: {
    fontSize: 12,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 8,
  },
  recordsList: {
    gap: 12,
  },
  recordItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#000000",
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
  recordExercise: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  recordValue: {
    fontSize: 16,
    fontWeight: "900",
    color: "#1E40AF",
  },
});