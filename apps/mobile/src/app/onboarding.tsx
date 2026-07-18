import React from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Platform,
  Dimensions,
} from "react-native";
import { Image } from "expo-image";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { storage } from "../utils/storage";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const IMAGE_SIZE = Math.min(SCREEN_WIDTH * 0.75, 340);

// Simple local storage wrapper to persist completed state
const persistOnboardingComplete = async () => {
  try {
    await storage.setItem("has_completed_onboarding", "true");
  } catch (e) {}
};

const onboardingContent = {
  student: {
    image: require("@/assets/images/student-onboarding.png"),
    title: "Welcome to Smart Timetable",
    description:
      "Access your class schedule, anytime, anywhere with ease.",
  },
  lecturer: {
    image: require("@/assets/images/lecturer-onboarding.png"),
    title: "Welcome to Smart Timetable",
    description:
      "Access your teaching schedule, manage classes and stay updated every day.",
  },
};

export default function OnboardingScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const role = params.role === "lecturer" ? "lecturer" : "student";
  const content = onboardingContent[role];

  const handleGetStarted = async () => {
    await persistOnboardingComplete();
    router.push({
      pathname: "/login",
      params: { initialRole: role },
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.content}>
        {/* Top section with illustration */}
        <View style={styles.imageSection}>
          <View style={styles.imageContainer}>
            <Image
              source={content.image}
              style={styles.onboardingImage}
              contentFit="contain"
            />
          </View>
        </View>

        {/* Bottom section with text and button */}
        <View style={styles.textSection}>
          <View style={styles.rolePill}>
            <Ionicons
              name={role === "student" ? "school-outline" : "briefcase-outline"}
              size={16}
              color={role === "student" ? "#1a56db" : "#4338ca"}
            />
            <Text
              style={[
                styles.rolePillText,
                role === "lecturer" && styles.rolePillTextLecturer,
              ]}
            >
              {role === "student" ? "Student" : "Lecturer"}
            </Text>
          </View>

          <Text style={styles.title}>{content.title}</Text>
          <Text style={styles.description}>{content.description}</Text>

          {/* Pagination dot (single screen indicator) */}
          <View style={styles.dotsRow}>
            <View
              style={[
                styles.dot,
                styles.dotActive,
                role === "lecturer" && styles.dotActiveLecturer,
              ]}
            />
          </View>

          <TouchableOpacity
            style={[
              styles.getStartedBtn,
              role === "student" ? styles.btnStudent : styles.btnLecturer,
            ]}
            onPress={handleGetStarted}
            activeOpacity={0.85}
          >
            <Text style={styles.getStartedText}>Get Started</Text>
            <Ionicons name="arrow-forward" size={22} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
  },
  imageSection: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 40,
    paddingHorizontal: 24,
  },
  imageContainer: {
    width: IMAGE_SIZE,
    height: IMAGE_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  onboardingImage: {
    width: "100%",
    height: "100%",
  },
  textSection: {
    paddingHorizontal: 32,
    paddingBottom: 40,
    alignItems: "center",
    gap: 12,
  },
  rolePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#f1f5f9",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 4,
  },
  rolePillText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#1a56db",
  },
  rolePillTextLecturer: {
    color: "#4338ca",
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0f172a",
    textAlign: "center",
    letterSpacing: 0.3,
  },
  description: {
    fontSize: 17,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 26,
    maxWidth: 320,
  },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginVertical: 8,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#e2e8f0",
  },
  dotActive: {
    backgroundColor: "#1a56db",
    width: 32,
    borderRadius: 5,
  },
  dotActiveLecturer: {
    backgroundColor: "#4338ca",
  },
  getStartedBtn: {
    flexDirection: "row",
    width: "100%",
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
    marginTop: 8,
  },
  btnStudent: {
    backgroundColor: "#1a56db",
    shadowColor: "#1a56db",
  },
  btnLecturer: {
    backgroundColor: "#4338ca",
    shadowColor: "#4338ca",
  },
  getStartedText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "700",
  },
});
