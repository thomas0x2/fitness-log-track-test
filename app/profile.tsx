import React from "react";
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function ProfileScreen() {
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

  const handleSettingsPress = () => {
    Alert.alert("Settings", "Settings coming soon!");
  };

  const handleExportPress = () => {
    Alert.alert("Export Data", "Data export coming soon!");
  };

  const handleSharePress = () => {
    Alert.alert("Share Progress", "Sharing coming soon!");
  };

  // Calculate streak
  const sortedWorkouts = workouts
    .filter(w => w.completed)
    .sort((a, b) => b.date - a.date);

  let currentStreak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < sortedWorkouts.length; i++) {
    const workoutDate = new Date(sortedWorkouts[i].date);
    workoutDate.setHours(0, 0, 0, 0);
    
    const daysDiff = Math.floor((today.getTime() - workoutDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff === currentStreak) {
      currentStreak++;
    } else {
      break;
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>PROFILE</Text>
          <Text style={styles.subtitle}>YOUR FITNESS JOURNEY</Text>
        </View>

        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={48} color="#1E40AF" />
          </View>
          <Text style={styles.userName}>FITNESS WARRIOR</Text>
          <Text style={styles.userLevel}>Level {Math.floor(stats.totalWorkouts / 5) + 1}</Text>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{stats.totalWorkouts}</Text>
            <Text style={styles.statLabel}>Total Workouts</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{currentStreak}</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{Math.round(stats.totalWeight)}</Text>
            <Text style={styles.statLabel}>Lbs Lifted</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{stats.avgDuration}</Text>
            <Text style={styles.statLabel}>Avg Duration</Text>
          </View>
        </View>

        {/* Badges Section */}
        <View style={styles.badgesSection}>
          <Text style={styles.sectionTitle}>BADGES EARNED</Text>
          <View style={styles.badgesGrid}>
            {stats.totalWorkouts >= 1 && (
              <View style={styles.badge}>
                <Ionicons name="play" size={24} color="#22C55E" />
                <Text style={styles.badgeText}>First Workout</Text>
              </View>
            )}
            {stats.totalWorkouts >= 5 && (
              <View style={styles.badge}>
                <Ionicons name="flame" size={24} color="#FF6B35" />
                <Text style={styles.badgeText}>5 Workouts</Text>
              </View>
            )}
            {stats.totalWorkouts >= 10 && (
              <View style={styles.badge}>
                <Ionicons name="trophy" size={24} color="#FFD700" />
                <Text style={styles.badgeText}>10 Workouts</Text>
              </View>
            )}
            {stats.completionRate >= 80 && (
              <View style={styles.badge}>
                <Ionicons name="checkmark-circle" size={24} color="#8B5CF6" />
                <Text style={styles.badgeText}>Consistent</Text>
              </View>
            )}
            {currentStreak >= 7 && (
              <View style={styles.badge}>
                <Ionicons name="calendar" size={24} color="#06B6D4" />
                <Text style={styles.badgeText}>Week Streak</Text>
              </View>
            )}
            {stats.totalWeight >= 1000 && (
              <View style={styles.badge}>
                <Ionicons name="barbell" size={24} color="#EF4444" />
                <Text style={styles.badgeText}>1K Club</Text>
              </View>
            )}
          </View>
        </View>

        {/* Menu Options */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>OPTIONS</Text>
          
          <TouchableOpacity style={styles.menuItem} onPress={handleSettingsPress}>
            <View style={styles.menuIcon}>
              <Ionicons name="settings" size={20} color="#1E40AF" />
            </View>
            <Text style={styles.menuText}>Settings</Text>
            <Ionicons name="chevron-forward" size={20} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={handleExportPress}>
            <View style={styles.menuIcon}>
              <Ionicons name="download" size={20} color="#1E40AF" />
            </View>
            <Text style={styles.menuText}>Export Data</Text>
            <Ionicons name="chevron-forward" size={20} color="#6B7280" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem} onPress={handleSharePress}>
            <View style={styles.menuIcon}>
              <Ionicons name="share" size={20} color="#1E40AF" />
            </View>
            <Text style={styles.menuText}>Share Progress</Text>
            <Ionicons name="chevron-forward" size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View style={styles.appInfo}>
          <Text style={styles.appInfoText}>FITBEAST v1.0.0</Text>
          <Text style={styles.appInfoSubtext}>Built for champions</Text>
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
  profileCard: {
    backgroundColor: "#F8FAFC",
    marginHorizontal: 24,
    borderRadius: 16,
    padding: 32,
    alignItems: "center",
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
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  userName: {
    fontSize: 20,
    fontWeight: "900",
    color: "#1A1A1A",
    letterSpacing: 1,
  },
  userLevel: {
    fontSize: 14,
    color: "#1E40AF",
    fontWeight: "600",
    marginTop: 4,
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 24,
    marginBottom: 32,
    gap: 12,
  },
  statBox: {
    flex: 1,
    minWidth: "45%",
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
    color: "#6B7280",
    marginTop: 4,
    textAlign: "center",
  },
  badgesSection: {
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
  badgesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  badge: {
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    minWidth: 100,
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
  badgeText: {
    fontSize: 10,
    color: "#1A1A1A",
    fontWeight: "600",
    marginTop: 8,
    textAlign: "center",
  },
  menuSection: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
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
  menuIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  menuText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A1A",
  },
  appInfo: {
    alignItems: "center",
    paddingBottom: 100,
  },
  appInfoText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1E40AF",
    letterSpacing: 1,
  },
  appInfoSubtext: {
    fontSize: 10,
    color: "#6B7280",
    marginTop: 4,
  },
});