import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function RoleChooserScreen() {
  const router = useRouter();
  const [selectedRole, setSelectedRole] = useState<"student" | "lecturer" | null>(null);

  const handleContinue = () => {
    if (selectedRole) {
      router.push({
        pathname: "/onboarding",
        params: { role: selectedRole },
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        {/* Header section */}
        <View style={styles.header}>
          <View style={styles.brandBadge}>
            <Ionicons name="school-outline" size={22} color="#1a56db" />
            <Text style={styles.brandBadgeText}>Smart Timetable</Text>
          </View>
          <Text style={styles.title}>Choose Your Role</Text>
          <Text style={styles.subtitle}>
            Select how you use the app to get a tailored experience
          </Text>
        </View>

        {/* Role Cards */}
        <View style={styles.cardsContainer}>
          {/* Student Card */}
          <TouchableOpacity
            style={[
              styles.card,
              selectedRole === "student" && styles.cardSelectedStudent,
            ]}
            onPress={() => setSelectedRole("student")}
            activeOpacity={0.85}
          >
            <View style={styles.cardHeader}>
              <View style={[styles.iconWrapper, styles.iconBgStudent]}>
                <Ionicons
                  name="school-outline"
                  size={28}
                  color={selectedRole === "student" ? "#1a56db" : "#3b82f6"}
                />
              </View>
              {selectedRole === "student" && (
                <View style={styles.checkBadge}>
                  <Ionicons name="checkmark-circle" size={24} color="#1a56db" />
                </View>
              )}
            </View>
            <Text style={styles.cardTitle}>I am a Student</Text>
            <Text style={styles.cardDesc}>
              Access your class schedules, exam timetables, and get notified of venue changes instantly.
            </Text>
          </TouchableOpacity>

          {/* Lecturer Card */}
          <TouchableOpacity
            style={[
              styles.card,
              selectedRole === "lecturer" && styles.cardSelectedLecturer,
            ]}
            onPress={() => setSelectedRole("lecturer")}
            activeOpacity={0.85}
          >
            <View style={styles.cardHeader}>
              <View style={[styles.iconWrapper, styles.iconBgLecturer]}>
                <Ionicons
                  name="briefcase-outline"
                  size={28}
                  color={selectedRole === "lecturer" ? "#4338ca" : "#6366f1"}
                />
              </View>
              {selectedRole === "lecturer" && (
                <View style={styles.checkBadge}>
                  <Ionicons name="checkmark-circle" size={24} color="#4338ca" />
                </View>
              )}
            </View>
            <Text style={styles.cardTitle}>I am a Lecturer</Text>
            <Text style={styles.cardDesc}>
              Manage your teaching schedule, track assigned modules, and handle room capacities.
            </Text>
          </TouchableOpacity>
        </View>

        {/* Continue Button */}
        <View style={styles.bottomSection}>
          <TouchableOpacity
            style={[
              styles.continueBtn,
              !selectedRole && styles.continueBtnDisabled,
              selectedRole === "student" && styles.btnStudent,
              selectedRole === "lecturer" && styles.btnLecturer,
            ]}
            onPress={handleContinue}
            disabled={!selectedRole}
            activeOpacity={0.85}
          >
            <Text style={styles.continueBtnText}>Continue</Text>
            <Ionicons name="arrow-forward" size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
    justifyContent: "space-between",
  },
  header: {
    marginTop: 32,
    alignItems: "center",
    gap: 10,
  },
  brandBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#eff6ff",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 24,
    marginBottom: 8,
  },
  brandBadgeText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1a56db",
    letterSpacing: 0.3,
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#0f172a",
    textAlign: "center",
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 17,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 24,
    maxWidth: 300,
  },
  cardsContainer: {
    gap: 20,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 24,
    borderWidth: 2.5,
    borderColor: "#e2e8f0",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.04,
    shadowRadius: 16,
    elevation: 3,
  },
  cardSelectedStudent: {
    borderColor: "#1a56db",
    backgroundColor: "#f0f5ff",
    shadowColor: "#1a56db",
    shadowOpacity: 0.12,
  },
  cardSelectedLecturer: {
    borderColor: "#4338ca",
    backgroundColor: "#f0f0ff",
    shadowColor: "#4338ca",
    shadowOpacity: 0.12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  iconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  iconBgStudent: {
    backgroundColor: "#dbeafe",
  },
  iconBgLecturer: {
    backgroundColor: "#e0e7ff",
  },
  checkBadge: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 8,
  },
  cardDesc: {
    fontSize: 15,
    color: "#64748b",
    lineHeight: 22,
  },
  bottomSection: {
    gap: 12,
  },
  continueBtn: {
    flexDirection: "row",
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  continueBtnDisabled: {
    backgroundColor: "#cbd5e1",
    shadowOpacity: 0,
  },
  btnStudent: {
    backgroundColor: "#1a56db",
    shadowColor: "#1a56db",
  },
  btnLecturer: {
    backgroundColor: "#4338ca",
    shadowColor: "#4338ca",
  },
  continueBtnText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "700",
  },
});
