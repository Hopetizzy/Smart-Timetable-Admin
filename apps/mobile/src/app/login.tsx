import React, { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Ionicons } from "@expo/vector-icons";
import { storage } from "../utils/storage";

export default function LoginScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const role = params.initialRole === "lecturer" ? "lecturer" : "student";

  // Student inputs
  const [matricNumber, setMatricNumber] = useState("");

  // Lecturer inputs
  const [emailOrStaff, setEmailOrStaff] = useState("");

  // Common inputs
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const loginMutation = useMutation(api.auth.login);

  const handleBack = () => {
    router.replace("/role-chooser");
  };

  const handleLogin = async () => {
    setErrorMessage("");
    setIsLoading(true);

    try {
      if (role === "student") {
        if (!matricNumber || !password) {
          setErrorMessage("Please fill in all student credentials.");
          setIsLoading(false);
          return;
        }

        const res = await loginMutation({
          matricNumber: matricNumber.trim(),
          password: password,
        });

        setIsLoading(false);

        if (res.success && res.token && res.fullName && res.role) {
          await storage.setItem("session_token", res.token);
          await storage.setItem("user_name", res.fullName);
          await storage.setItem("user_role", res.role);
          await storage.setItem("user_password", password);
          router.replace("/");
        } else {
          setErrorMessage(res.error || "Invalid Student Matric Number or Password.");
        }
      } else {
        if (!emailOrStaff || !password) {
          setErrorMessage("Please fill in all lecturer credentials.");
          setIsLoading(false);
          return;
        }

        const res = await loginMutation({
          email: emailOrStaff.trim(),
          password: password,
        });

        setIsLoading(false);

        if (res.success && res.token && res.fullName && res.role) {
          await storage.setItem("session_token", res.token);
          await storage.setItem("user_name", res.fullName);
          await storage.setItem("user_role", res.role);
          await storage.setItem("user_password", password);
          router.replace("/");
        } else {
          setErrorMessage(res.error || "Invalid Lecturer Credentials or Password.");
        }
      }
    } catch (e) {
      setErrorMessage("Connection to auth server failed.");
      setIsLoading(false);
    }
  };

  const isStudent = role === "student";
  const accentColor = isStudent ? "#1a56db" : "#4338ca";

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <StatusBar barStyle="dark-content" />
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        {/* Back button */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
          accessibilityLabel="Go back to role selection"
          accessibilityRole="button"
        >
          <Ionicons name="arrow-back" size={24} color="#0f172a" />
        </TouchableOpacity>

        {/* Branding header */}
        <View style={styles.brandSection}>
          <View
            style={[
              styles.logoContainer,
              { backgroundColor: accentColor },
            ]}
          >
            <Ionicons name="school-outline" size={36} color="#ffffff" />
          </View>
          <Text style={styles.brandTitle}>SMART TIMETABLE</Text>
          <View style={[styles.roleLabelBadge, { backgroundColor: isStudent ? "#eff6ff" : "#eef2ff" }]}>
            <Ionicons
              name={isStudent ? "school-outline" : "briefcase-outline"}
              size={16}
              color={accentColor}
            />
            <Text style={[styles.roleLabelText, { color: accentColor }]}>
              {isStudent ? "STUDENT" : "LECTURER"} LOGIN
            </Text>
          </View>
        </View>

        {/* Form card */}
        <View style={styles.formCard}>
          <Text style={styles.welcomeText}>Welcome Back!</Text>
          <Text style={styles.welcomeSub}>
            Sign in to your {isStudent ? "student" : "lecturer"} account to continue
          </Text>

          {errorMessage ? (
            <View style={styles.errorAlert} accessibilityRole="alert">
              <Ionicons name="alert-circle" size={18} color="#b91c1c" />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Dynamic input fields based on locked role */}
          {isStudent ? (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Matric Number</Text>
              <View style={styles.inputWrapper}>
                <Ionicons
                  name="id-card-outline"
                  size={20}
                  color="#94a3b8"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your matric number"
                  placeholderTextColor="#9ca3af"
                  value={matricNumber}
                  onChangeText={setMatricNumber}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isLoading}
                />
              </View>
            </View>
          ) : (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email or Staff ID</Text>
              <View style={styles.inputWrapper}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color="#94a3b8"
                  style={styles.inputIcon}
                />
                <TextInput
                  style={styles.input}
                  placeholder="Enter your email or staff ID"
                  placeholderTextColor="#9ca3af"
                  value={emailOrStaff}
                  onChangeText={setEmailOrStaff}
                  autoCapitalize="none"
                  autoCorrect={false}
                  editable={!isLoading}
                  keyboardType="email-address"
                />
              </View>
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputWrapper}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color="#94a3b8"
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, styles.passwordInput]}
                placeholder="Enter your password"
                placeholderTextColor="#9ca3af"
                secureTextEntry={!showPassword}
                value={password}
                onChangeText={setPassword}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!isLoading}
              />
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
                accessibilityLabel={showPassword ? "Hide password" : "Show password"}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={22}
                  color="#94a3b8"
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.forgotContainer}>
            <Text style={[styles.forgotText, { color: accentColor }]}>
              Forgot Password?
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.submitButton,
              { backgroundColor: accentColor, shadowColor: accentColor },
              isLoading && styles.btnDisabled,
            ]}
            onPress={handleLogin}
            disabled={isLoading}
            activeOpacity={0.85}
          >
            {isLoading ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <View style={styles.submitContent}>
                <Text style={styles.submitButtonText}>Login</Text>
                <Ionicons name="log-in-outline" size={22} color="#ffffff" />
              </View>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.contactAdmin}>
          <Text style={styles.contactAdminText}>
            Don't have an account?{" "}
            <Text style={[styles.boldText, { color: accentColor }]}>
              Contact Admin
            </Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  scrollContainer: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  backButton: {
    marginTop: 56,
    marginBottom: 8,
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  brandSection: {
    alignItems: "center",
    marginTop: 16,
    marginBottom: 32,
    gap: 8,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: "#1e293b",
    letterSpacing: 1.5,
  },
  roleLabelBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  roleLabelText: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 1.5,
  },
  formCard: {
    backgroundColor: "#ffffff",
    borderRadius: 24,
    padding: 28,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.04,
    shadowRadius: 24,
    elevation: 3,
  },
  welcomeText: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 4,
  },
  welcomeSub: {
    fontSize: 15,
    color: "#64748b",
    marginBottom: 28,
    lineHeight: 22,
  },
  errorAlert: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 14,
    padding: 14,
    marginBottom: 20,
  },
  errorText: {
    color: "#b91c1c",
    fontSize: 14,
    fontWeight: "500",
    flex: 1,
  },
  inputGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    backgroundColor: "#f8fafc",
  },
  inputIcon: {
    marginLeft: 16,
  },
  input: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 14,
    fontSize: 16,
    color: "#0f172a",
  },
  passwordInput: {
    paddingRight: 4,
  },
  eyeButton: {
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  forgotContainer: {
    alignSelf: "flex-end",
    marginBottom: 24,
  },
  forgotText: {
    fontSize: 14,
    fontWeight: "700",
  },
  submitButton: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 4,
  },
  submitContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  btnDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "700",
  },
  contactAdmin: {
    marginTop: 28,
    alignItems: "center",
  },
  contactAdminText: {
    fontSize: 15,
    color: "#64748b",
  },
  boldText: {
    fontWeight: "700",
  },
});
