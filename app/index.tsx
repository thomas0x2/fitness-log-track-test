import React, { useState } from "react";
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";

export default function WorkoutsScreen() {
  const workouts = useQuery(api.workouts.list);
  const stats = useQuery(api.workouts.getRecentStats);
  const createWorkout = useMutation(api.workouts.create);
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateWorkout = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    
    setIsCreating(true);
    try {
      const workoutName = `Workout ${new Date().toLocaleDateString()}`;
      const workoutId = await createWorkout({ name: workoutName });
      router.push(`/workout/${workoutId}`);
    } catch (error) {
      Alert.alert("Error", "Failed to create workout");
    } finally {
      setIsCreating(false);
    }
  };

  const handleWorkoutPress = (workoutId: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push(`/workout/${workoutId}`);
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  if (workouts === undefined || stats === undefined) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>FITBEAST</Text>
          <Text style={styles.subtitle}>CRUSH YOUR LIMITS</Text>
        </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.totalWorkouts}</Text>
            <Text style={styles.statLabel}>WORKOUTS</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{Math.round(stats.totalWeight)}</Text>
            <Text style={styles.statLabel}>LBS LIFTED</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{stats.completionRate}%</Text>
            <Text style={styles.statLabel}>COMPLETION</Text>
          </View>
        </View>

        {/* Create Workout Button */}
        <TouchableOpacity
          style={styles.createButton}
          onPress={handleCreateWorkout}
          disabled={isCreating}
        >
          <Ionicons name="add" size={24} color="#000" />
          <Text style={styles.createButtonText}>
            {isCreating ? "CREATING..." : "START NEW WORKOUT"}
          </Text>
        </TouchableOpacity>

        {/* Recent Workouts */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>RECENT SESSIONS</Text>
        </View>

        {workouts.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="barbell-outline" size={64} color="#333" />
            <Text style={styles.emptyTitle}>NO WORKOUTS YET</Text>
            <Text style={styles.emptySubtitle}>
              Start your first workout to begin tracking your progress
            </Text>
          </View>
        ) : (
          <View style={styles.workoutsList}>
            {workouts.slice(0, 10).map((workout) => (
              <TouchableOpacity 
                key={workout._id} 
                style={styles.workoutCard}
                onPress={() => handleWorkoutPress(workout._id)}
              >
                <View style={styles.workoutHeader}>
                  <Text style={styles.workoutName}>{workout.name}</Text>
                  <View style={[
                    styles.statusBadge,
                    workout.completed ? styles.completedBadge : styles.incompleteBadge
                  ]}>
                    <Text style={[
                      styles.statusText,
                      workout.completed ? styles.completedText : styles.incompleteText
                    ]}>
                      {workout.completed ? "DONE" : "IN PROGRESS"}
                    </Text>
                  </View>
                </View>
                <Text style={styles.workoutDate}>{formatDate(workout.date)}</Text>
                <View style={styles.workoutStats}>
                  <View style={styles.workoutStat}>
                    <Text style={styles.workoutStatNumber}>{workout.exerciseCount}</Text>
                    <Text style={styles.workoutStatLabel}>exercises</Text>
                  </View>
                  <View style={styles.workoutStat}>
                    <Text style={styles.workoutStatNumber}>{workout.duration}</Text>
                    <Text style={styles.workoutStatLabel}>minutes</Text>
                  </View>
                  <View style={styles.workoutStat}>
                    <Text style={styles.workoutStatNumber}>{Math.round(workout.totalWeight)}</Text>
                    <Text style={styles.workoutStatLabel}>lbs</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#FF6B35",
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
    color: "#FF6B35",
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
    letterSpacing: 1,
    marginTop: 4,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 24,
    marginBottom: 32,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#111",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#222",
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "900",
    color: "#FF6B35",
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#666",
    marginTop: 4,
    letterSpacing: 1,
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FF6B35",
    marginHorizontal: 24,
    borderRadius: 16,
    paddingVertical: 20,
    marginBottom: 32,
    gap: 8,
  },
  createButtonText: {
    fontSize: 16,
    fontWeight: "900",
    color: "#000",
    letterSpacing: 1,
  },
  sectionHeader: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#FFF",
    letterSpacing: 1,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#FFF",
    marginTop: 16,
    letterSpacing: 1,
  },
  emptySubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginTop: 8,
    lineHeight: 20,
  },
  workoutsList: {
    paddingHorizontal: 24,
    gap: 12,
    paddingBottom: 100,
  },
  workoutCard: {
    backgroundColor: "#111",
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: "#222",
  },
  workoutHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  workoutName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFF",
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  completedBadge: {
    backgroundColor: "#22C55E20",
  },
  incompleteBadge: {
    backgroundColor: "#FF6B3520",
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  completedText: {
    color: "#22C55E",
  },
  incompleteText: {
    color: "#FF6B35",
  },
  workoutDate: {
    fontSize: 12,
    color: "#666",
    marginBottom: 16,
  },
  workoutStats: {
    flexDirection: "row",
    gap: 24,
  },
  workoutStat: {
    alignItems: "center",
  },
  workoutStatNumber: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FF6B35",
  },
  workoutStatLabel: {
    fontSize: 10,
    color: "#666",
    marginTop: 2,
  },
});
