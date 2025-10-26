import React, { useState } from "react";
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, router } from "expo-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import * as Haptics from "expo-haptics";

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const workoutId = id as Id<"workouts">;
  
  const workout = useQuery(api.workouts.get, { id: workoutId });
  const exercises = useQuery(api.exercises.listByWorkout, { workoutId });
  const updateWorkout = useMutation(api.workouts.update);
  const createExercise = useMutation(api.exercises.create);
  const updateExercise = useMutation(api.exercises.update);
  
  const [showAddExercise, setShowAddExercise] = useState(false);
  const [newExerciseName, setNewExerciseName] = useState("");
  const [startTime] = useState(Date.now());

  if (workout === undefined || exercises === undefined) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (workout === null) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Workout not found</Text>
        </View>
      </SafeAreaView>
    );
  }

  const handleAddExercise = async () => {
    if (!newExerciseName.trim()) return;
    
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    try {
      await createExercise({
        workoutId,
        name: newExerciseName.trim(),
        sets: [{ reps: 0, weight: 0, completed: false }],
      });
      setNewExerciseName("");
      setShowAddExercise(false);
    } catch (error) {
      Alert.alert("Error", "Failed to add exercise");
    }
  };

  const handleCompleteWorkout = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }

    const duration = Math.round((Date.now() - startTime) / 60000);
    
    try {
      await updateWorkout({
        id: workoutId,
        completed: true,
        duration,
      });
      Alert.alert("Workout Complete!", "Great job crushing that workout!", [
        { text: "OK", onPress: () => router.back() }
      ]);
    } catch (error) {
      Alert.alert("Error", "Failed to complete workout");
    }
  };

  const handleSetUpdate = async (exerciseId: Id<"exercises">, setIndex: number, field: 'reps' | 'weight' | 'completed', value: number | boolean) => {
    const exercise = exercises.find(e => e._id === exerciseId);
    if (!exercise) return;

    const updatedSets = exercise.sets.map((set, index) => 
      index === setIndex ? { ...set, [field]: value } : set
    );

    try {
      await updateExercise({
        id: exerciseId,
        sets: updatedSets,
      });
    } catch (error) {
      Alert.alert("Error", "Failed to update set");
    }
  };

  const addSet = async (exerciseId: Id<"exercises">) => {
    const exercise = exercises.find(e => e._id === exerciseId);
    if (!exercise) return;

    const newSets = [...exercise.sets, { reps: 0, weight: 0, completed: false }];
    
    try {
      await updateExercise({
        id: exerciseId,
        sets: newSets,
      });
    } catch (error) {
      Alert.alert("Error", "Failed to add set");
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#1E40AF" />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.title}>{workout.name}</Text>
            <Text style={styles.subtitle}>
              {new Date(workout.date).toLocaleDateString()}
            </Text>
          </View>
        </View>

        {/* Workout Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{exercises.length}</Text>
            <Text style={styles.statLabel}>EXERCISES</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{Math.round(workout.totalWeight)}</Text>
            <Text style={styles.statLabel}>LBS LIFTED</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{workout.duration}</Text>
            <Text style={styles.statLabel}>MINUTES</Text>
          </View>
        </View>

        {/* Exercises List */}
        <View style={styles.exercisesSection}>
          <Text style={styles.sectionTitle}>EXERCISES</Text>
          
          {exercises.map((exercise) => (
            <View key={exercise._id} style={styles.exerciseCard}>
              <Text style={styles.exerciseName}>{exercise.name}</Text>
              
              {/* Sets Header */}
              <View style={styles.setsHeader}>
                <Text style={styles.setHeaderText}>SET</Text>
                <Text style={styles.setHeaderText}>REPS</Text>
                <Text style={styles.setHeaderText}>WEIGHT</Text>
                <Text style={styles.setHeaderText}>✓</Text>
              </View>

              {/* Sets */}
              {exercise.sets.map((set, index) => (
                <View key={index} style={styles.setRow}>
                  <Text style={styles.setNumber}>{index + 1}</Text>
                  
                  <TextInput
                    style={styles.setInput}
                    value={set.reps.toString()}
                    onChangeText={(text) => {
                      const reps = parseInt(text) || 0;
                      handleSetUpdate(exercise._id, index, 'reps', reps);
                    }}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor="#666"
                  />
                  
                  <TextInput
                    style={styles.setInput}
                    value={set.weight.toString()}
                    onChangeText={(text) => {
                      const weight = parseInt(text) || 0;
                      handleSetUpdate(exercise._id, index, 'weight', weight);
                    }}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor="#666"
                  />
                  
                  <TouchableOpacity
                    style={[styles.checkButton, set.completed && styles.checkButtonCompleted]}
                    onPress={() => handleSetUpdate(exercise._id, index, 'completed', !set.completed)}
                  >
                    {set.completed && <Ionicons name="checkmark" size={16} color="#000" />}
                  </TouchableOpacity>
                </View>
              ))}

              {/* Add Set Button */}
              <TouchableOpacity
                style={styles.addSetButton}
                onPress={() => addSet(exercise._id)}
              >
                <Ionicons name="add" size={16} color="#1E40AF" />
                <Text style={styles.addSetText}>Add Set</Text>
              </TouchableOpacity>
            </View>
          ))}

          {/* Add Exercise */}
          {showAddExercise ? (
            <View style={styles.addExerciseForm}>
              <TextInput
                style={styles.exerciseInput}
                value={newExerciseName}
                onChangeText={setNewExerciseName}
                placeholder="Exercise name"
                placeholderTextColor="#666"
                autoFocus
              />
              <View style={styles.addExerciseButtons}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => {
                    setShowAddExercise(false);
                    setNewExerciseName("");
                  }}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={handleAddExercise}
                >
                  <Text style={styles.addButtonText}>Add</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              style={styles.addExerciseButton}
              onPress={() => setShowAddExercise(true)}
            >
              <Ionicons name="add" size={20} color="#1E40AF" />
              <Text style={styles.addExerciseText}>Add Exercise</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Complete Workout Button */}
        {!workout.completed && (
          <TouchableOpacity
            style={styles.completeButton}
            onPress={handleCompleteWorkout}
          >
            <Ionicons name="checkmark-circle" size={24} color="#FFFFFF" />
            <Text style={styles.completeButtonText}>COMPLETE WORKOUT</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: 100 }} />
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
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
  },
  backButton: {
    marginRight: 16,
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: "900",
    color: "#1A1A1A",
  },
  subtitle: {
    fontSize: 14,
    color: "#6B7280",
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
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 16,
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
  statNumber: {
    fontSize: 20,
    fontWeight: "900",
    color: "#1E40AF",
  },
  statLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#6B7280",
    marginTop: 4,
    letterSpacing: 1,
  },
  exercisesSection: {
    paddingHorizontal: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: "#1A1A1A",
    letterSpacing: 1,
    marginBottom: 16,
  },
  exerciseCard: {
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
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
  exerciseName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1A1A1A",
    marginBottom: 16,
  },
  setsHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#E2E8F0",
  },
  setHeaderText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6B7280",
    flex: 1,
    textAlign: "center",
  },
  setRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  setNumber: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A1A1A",
    flex: 1,
    textAlign: "center",
  },
  setInput: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 8,
    padding: 8,
    color: "#1A1A1A",
    textAlign: "center",
    fontSize: 14,
    fontWeight: "600",
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  checkButton: {
    flex: 1,
    height: 32,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  checkButtonCompleted: {
    backgroundColor: "#22C55E",
    borderColor: "#22C55E",
  },
  addSetButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    paddingVertical: 8,
    gap: 4,
  },
  addSetText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1E40AF",
  },
  addExerciseButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    paddingVertical: 20,
    marginBottom: 24,
    gap: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderStyle: "dashed",
  },
  addExerciseText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1E40AF",
  },
  addExerciseForm: {
    backgroundColor: "#F8FAFC",
    borderRadius: 16,
    padding: 20,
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
  exerciseInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    color: "#1A1A1A",
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  addExerciseButtons: {
    flexDirection: "row",
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748B",
  },
  addButton: {
    flex: 1,
    backgroundColor: "#1E40AF",
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  completeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#22C55E",
    marginHorizontal: 24,
    borderRadius: 16,
    paddingVertical: 20,
    marginTop: 24,
    gap: 8,
    shadowColor: "#22C55E",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  completeButtonText: {
    fontSize: 16,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
});