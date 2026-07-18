import React, { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  SafeAreaView,
  ActivityIndicator,
  Platform,
  Modal,
  TextInput,
} from "react-native";
import { useRouter } from "expo-router";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { FloatingTabBar } from "@/components/FloatingTabBar";
import { Ionicons } from "@expo/vector-icons";
import { storage } from "../utils/storage";

// Local storage checks
const checkOnboardingAndAuth = async (): Promise<{
  onboardingComplete: boolean;
  isLoggedIn: boolean;
}> => {
  try {
    const onboard = (await storage.getItem("has_completed_onboarding")) === "true";
    const token = await storage.getItem("session_token");
    const logged = token !== null && token !== "";
    return { onboardingComplete: onboard, isLoggedIn: logged };
  } catch (e) {}
  return { onboardingComplete: false, isLoggedIn: false };
};

type TabType = "home" | "timetable" | "classes" | "notices" | "profile" | "explore";

export default function HomeScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<"student" | "lecturer" | "admin">("student");
  
  // Navigation tabs state
  const [activeTab, setActiveTab] = useState<TabType>("home");

  // Filter chips notice board state
  const [noticeFilter, setNoticeFilter] = useState<"All" | "General" | "Academic" | "Exams" | "Department">("All");

  // Timetable view state: Week View or Day View
  const [timetableViewMode, setTimetableViewMode] = useState<"week" | "day">("week");

  // Selected calendar date state
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<Date>(new Date());

  // Selected schedule class detail modal overlay
  const [selectedEntry, setSelectedEntry] = useState<any | null>(null);
  
  // Custom modals state
  const [isExamsModalOpen, setIsExamsModalOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsModalOpen, setIsNotificationsModalOpen] = useState(false);
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);
  const [selectedClassDetails, setSelectedClassDetails] = useState<any | null>(null);
  const [viewingClassStudents, setViewingClassStudents] = useState<any | null>(null);

  // Password change form states
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Convex Queries (active if token is loaded)
  const publishedData = useQuery(api.timetables.getPublishedWithEntries, token ? { token } : "skip");
  const noticesList = useQuery(api.notices.list, token ? { token } : "skip");
  const examsList = useQuery(api.exams.list, token ? { token } : "skip");
  const userProfile = useQuery(api.auth.me, token ? { token } : "skip");
  const notificationsList = useQuery(api.notifications.listForUser, token ? { token } : "skip");

  const changePasswordMutation = useMutation(api.auth.changePassword);
  const markNotificationAsReadMutation = useMutation(api.notifications.markAsRead);

  useEffect(() => {
    const initializeApp = async () => {
      const status = await checkOnboardingAndAuth();

      if (!status.onboardingComplete) {
        router.replace("/role-chooser");
      } else if (!status.isLoggedIn) {
        router.replace("/login");
      } else {
        try {
          const savedToken = await storage.getItem("session_token");
          const savedRole = await storage.getItem("user_role");
          setToken(savedToken);
          if (savedRole === "lecturer" || savedRole === "student" || savedRole === "admin") {
            setUserRole(savedRole);
          }
        } catch (e) {}
        setLoading(false);
      }
    };

    initializeApp();
  }, []);

  const handleLogout = async () => {
    try {
      await storage.removeItem("session_token");
      await storage.removeItem("user_name");
      await storage.removeItem("user_role");
    } catch (e) {}
    router.replace("/login");
  };

  const handleSavePassword = async () => {
    setErrorMsg("");
    setSuccessMsg("");

    if (!oldPassword || !newPassword || !confirmPassword) {
      setErrorMsg("Please fill in all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg("New passwords do not match.");
      return;
    }

    if (!token) {
      setErrorMsg("Session expired. Please log in again.");
      return;
    }

    try {
      const res = await changePasswordMutation({
        token: token,
        oldPassword: oldPassword,
        newPassword: newPassword,
      });

      if (res.success) {
        await storage.setItem("user_password", newPassword);
        setSuccessMsg("Password successfully changed!");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setTimeout(() => {
          setIsProfileOpen(false);
          setSuccessMsg("");
        }, 1200);
      } else {
        setErrorMsg("Failed to change password. Please check your credentials.");
      }
    } catch (e: unknown) {
      const errorMessageString = e instanceof Error ? e.message : "Failed to save password.";
      setErrorMsg(errorMessageString);
    }
  };

  // Derive records based on current role
  const rawEntries = publishedData?.entries || [];

  // 1. Student filters: Filter by student's real level name
  const studentEntries = rawEntries.filter((e) => e.levelName === userProfile?.levelName);

  // 2. Lecturer filters: Filter by lecturer's real email
  const lecturerEntries = rawEntries.filter((e) => e.lecturerEmail === userProfile?.email);

  // Get current day name dynamically
  const daysOfWeekFull = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const currentDayIndex = new Date().getDay();
  // Map index to name, defaulting to Monday on weekends to show some schedule
  const currentDayName = (currentDayIndex === 0 || currentDayIndex === 6) ? "Monday" : daysOfWeekFull[currentDayIndex];

  // Dynamic next class calculations
  const activeEntries = userRole === "student" ? studentEntries : lecturerEntries;
  
  // Helper to parse start time like "10:00 AM" into minutes from midnight
  const getMinutes = (timeStr: string) => {
    const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!match) return 0;
    let h = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    const ampm = match[3].toUpperCase();
    if (ampm === "PM" && h < 12) h += 12;
    if (ampm === "AM" && h === 12) h = 0;
    return h * 60 + m;
  };

  const currentMinutes = new Date().getHours() * 60 + new Date().getMinutes();
  
  const currentDayClasses = activeEntries.filter((e) => e.day === currentDayName);
  
  // Next class: First class of the current day whose start time is in the future,
  // or if none, the first class of the day.
  const nextClass = currentDayClasses.find((e) => getMinutes(e.startTime) > currentMinutes) || currentDayClasses[0];

  // Upcoming classes lists for today
  const upcomingTodayClasses = currentDayClasses;

  // Notices filtering
  const filteredNotices = (noticesList || []).filter((n) => {
    if (noticeFilter === "All") return true;
    return n.category === noticeFilter;
  });

  // Lecturer Dashboard Counts
  const lecturerClassesToday = lecturerEntries.filter((e) => e.day === currentDayName).length;
  const lecturerTotalClassesThisWeek = lecturerEntries.length;
  // Unique students count derived from distinct level groups the lecturer teaches
  const uniqueLevels = new Set(lecturerEntries.map((e) => e.levelName));
  const lecturerStudentsTeaching = uniqueLevels.size * 45;

  const getFormattedDate = () => {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Calendar calculation helpers
  const getMonday = (d: Date) => {
    const date = new Date(d);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(date.setDate(diff));
  };

  const getWeekRangeLabel = (d: Date) => {
    const mon = getMonday(d);
    const sun = new Date(mon);
    sun.setDate(mon.getDate() + 6);
    const sunStr = sun.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    if (mon.getMonth() !== sun.getMonth() || mon.getFullYear() !== sun.getFullYear()) {
      const monFull = mon.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
      return `${monFull} to ${sunStr}`;
    }
    const monStr = mon.toLocaleDateString("en-GB", { day: "numeric" });
    return `${monStr} to ${sunStr}`;
  };

  const getDayLabel = (d: Date) => {
    return d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  };

  const getDayOfMonthFor = (baseDate: Date, targetDayName: string) => {
    const mon = getMonday(baseDate);
    const dayOffset = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].indexOf(targetDayName);
    const targetDate = new Date(mon);
    targetDate.setDate(mon.getDate() + dayOffset);
    return targetDate.getDate().toString();
  };

  // Selected day name and its entries for list view
  const selectedDayName = selectedCalendarDate.toLocaleDateString("en-US", { weekday: "long" });
  const dayEntries = activeEntries.filter((item) => item.day === selectedDayName);

  // Week Grid definitions
  const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  const timeSlotsRow = [
    { start: "08:00 AM", end: "09:30 AM", timeLabel: "8 AM" },
    { start: "10:00 AM", end: "11:30 AM", timeLabel: "10 AM" },
    { start: "12:00 PM", end: "01:30 PM", timeLabel: "12 PM" },
    { start: "02:00 PM", end: "03:30 PM", timeLabel: "2 PM" },
  ];

  const getGridColor = (courseCode: string) => {
    if (courseCode.includes("MTH") || courseCode.includes("201")) return "#f5f3ff"; // light purple
    if (courseCode.includes("CSC") && courseCode.includes("206")) return "#eff6ff"; // light blue
    if (courseCode.includes("CSC") && courseCode.includes("205")) return "#fffbeb"; // light orange
    return "#ecfdf5"; // light green
  };

  const getGridBorderColor = (courseCode: string) => {
    if (courseCode.includes("MTH") || courseCode.includes("201")) return "#8b5cf6"; // purple
    if (courseCode.includes("CSC") && courseCode.includes("206")) return "#3b82f6"; // blue
    if (courseCode.includes("CSC") && courseCode.includes("205")) return "#f59e0b"; // orange
    return "#10b981"; // green
  };

  // Render components
  if (loading || publishedData === undefined || noticesList === undefined) {
    return (
      <View style={styles.splashContainer}>
        <StatusBar barStyle="light-content" />
        <View style={styles.splashGlass}>
          <View style={styles.splashLogo}>
            <Ionicons name="school-outline" size={40} color="#ffffff" />
          </View>
          <Text style={styles.splashTitle}>SMART TIMETABLE</Text>
          <Text style={styles.splashSubtitle}>HOPE TECH SYSTEM</Text>
          <ActivityIndicator size="small" color="#ffffff" style={styles.splashLoader} />
          <Text style={styles.splashFootnote}>Retrieving database...</Text>
        </View>
        <View style={styles.glowBubble} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        
        {/* ========================================== */}
        {/* HOME TAB - STUDENT DASHBOARD               */}
        {/* ========================================== */}
        {activeTab === "home" && userRole === "student" && (
          <View>
            {/* Header */}
            <View style={styles.header}>
              <View style={{ alignSelf: "flex-start", alignItems: "flex-start" }}>
                <Text style={styles.greeting}>Hello, {userProfile?.fullName.split(" ")[0] || "Daniel"} 👋</Text>
                <Text style={styles.subGreeting}>{userProfile?.departmentName || "Computer Science"}, Level {userProfile?.levelName || "ND II"}</Text>
              </View>
              <TouchableOpacity style={styles.bellBtn} onPress={() => setIsNotificationsModalOpen(true)}>
                <Ionicons name="notifications-outline" size={22} color="#475569" />
              </TouchableOpacity>
            </View>

            {/* Today Is Banner */}
            <View style={styles.todayBanner}>
              <Ionicons name="calendar" size={18} color="#2563eb" />
              <Text style={styles.todayBannerText}>Today is {getFormattedDate()}</Text>
            </View>

            {/* Next Class Widget */}
            {nextClass ? (
              <View style={styles.nextClassCard}>
                <Text style={styles.sectionHeader}>NEXT CLASS</Text>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <View style={{ alignItems: "flex-start" }}>
                    <Text style={styles.timeText}>{nextClass.startTime} - {nextClass.endTime}</Text>
                    <Text style={styles.courseTitle}>{nextClass.courseTitle}</Text>
                    <Text style={styles.roomText}>Room: {nextClass.roomName}</Text>
                  </View>
                  <View style={styles.mapIconCircle}>
                    <Ionicons name="map-outline" size={22} color="#2563eb" />
                  </View>
                </View>
              </View>
            ) : (
              <View style={styles.nextClassCard}>
                <Text style={styles.sectionHeader}>NEXT CLASS</Text>
                <Text style={styles.courseTitle}>No Scheduled Classes Today</Text>
              </View>
            )}

            {/* Quick Access Grid */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Quick Access</Text>
              <View style={styles.grid}>
                <TouchableOpacity style={styles.gridCard} onPress={() => setActiveTab("timetable")}>
                  <View style={[styles.gridIconWrapper, { backgroundColor: "#ecfdf5" }]}>
                    <Ionicons name="calendar-outline" size={24} color="#10b981" />
                  </View>
                  <Text style={styles.gridLabel}>My Timetable</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.gridCard} onPress={() => setIsExamsModalOpen(true)}>
                  <View style={[styles.gridIconWrapper, { backgroundColor: "#fffbeb" }]}>
                    <Ionicons name="clipboard-outline" size={24} color="#f59e0b" />
                  </View>
                  <Text style={styles.gridLabel}>Exams</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.gridCard} onPress={() => setActiveTab("notices")}>
                  <View style={[styles.gridIconWrapper, { backgroundColor: "#f3e8ff" }]}>
                    <Ionicons name="chatbubble-outline" size={24} color="#a855f7" />
                  </View>
                  <Text style={styles.gridLabel}>Notices</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.gridCard} onPress={() => setActiveTab("profile")}>
                  <View style={[styles.gridIconWrapper, { backgroundColor: "#eff6ff" }]}>
                    <Ionicons name="person-outline" size={24} color="#3b82f6" />
                  </View>
                  <Text style={styles.gridLabel}>Profile</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Upcoming Today schedule list */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Upcoming Today</Text>
              {upcomingTodayClasses.length === 0 ? (
                <Text style={styles.emptyText}>No classes scheduled for today.</Text>
              ) : (
                upcomingTodayClasses.map((item) => (
                  <TouchableOpacity
                    key={item._id}
                    style={styles.upcomingItem}
                    onPress={() => setSelectedEntry(item)}
                  >
                    <Text style={styles.upcomingTime}>{item.startTime}</Text>
                    <View style={{ flex: 1, marginLeft: 16, alignItems: "flex-start" }}>
                      <Text style={styles.upcomingTitle}>{item.courseTitle}</Text>
                      <Text style={styles.upcomingSub}>{item.roomName} • {item.lecturerName}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color="#94a3b8" />
                  </TouchableOpacity>
                ))
              )}
            </View>
          </View>
        )}

        {/* ========================================== */}
        {/* HOME TAB - LECTURER DASHBOARD              */}
        {/* ========================================== */}
        {activeTab === "home" && userRole === "lecturer" && (
          <View>
            {/* Header */}
            <View style={styles.header}>
              <View style={{ alignSelf: "flex-start", alignItems: "flex-start" }}>
                <Text style={styles.greeting}>Good Morning 👋</Text>
                <Text style={styles.greetingSubName}>{userProfile?.fullName || "Dr. John Doe"}</Text>
                <Text style={styles.subGreeting}>{userProfile?.departmentName || "Computer Science"} Department</Text>
              </View>
              <TouchableOpacity style={styles.bellBtn} onPress={() => setIsNotificationsModalOpen(true)}>
                <Ionicons name="notifications-outline" size={22} color="#475569" />
              </TouchableOpacity>
            </View>

            {/* Today Is Banner */}
            <View style={styles.todayBanner}>
              <Ionicons name="calendar" size={18} color="#4f46e5" />
              <Text style={styles.todayBannerText}>Today is {getFormattedDate()}</Text>
            </View>

            {/* Today's Overview dropdown style row */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Today&apos;s Overview</Text>
              <View style={styles.overviewStatsContainer}>
                
                {/* Stat 1 */}
                <View style={[styles.statBadgeCard, { borderLeftColor: "#10b981" }]}>
                  <View style={[styles.statIconBadgeCircle, { backgroundColor: "#e6fbf3" }]}>
                    <Ionicons name="calendar-outline" size={18} color="#10b981" />
                  </View>
                  <Text style={styles.statBadgeValue}>{lecturerClassesToday}</Text>
                  <Text style={styles.statBadgeLabel}>Classes Today</Text>
                </View>

                {/* Stat 2 */}
                <View style={[styles.statBadgeCard, { borderLeftColor: "#06b6d4" }]}>
                  <View style={[styles.statIconBadgeCircle, { backgroundColor: "#ecfdfa" }]}>
                    <Ionicons name="list-outline" size={18} color="#06b6d4" />
                  </View>
                  <Text style={styles.statBadgeValue}>{lecturerTotalClassesThisWeek}</Text>
                  <Text style={styles.statBadgeLabel}>Total Weekly</Text>
                </View>

                {/* Stat 3 */}
                <View style={[styles.statBadgeCard, { borderLeftColor: "#f59e0b" }]}>
                  <View style={[styles.statIconBadgeCircle, { backgroundColor: "#fffbeb" }]}>
                    <Ionicons name="people-outline" size={18} color="#f59e0b" />
                  </View>
                  <Text style={styles.statBadgeValue}>{lecturerStudentsTeaching}</Text>
                  <Text style={styles.statBadgeLabel}>Students</Text>
                </View>

              </View>
            </View>

            {/* Next Class card */}
            {nextClass ? (
              <View style={[styles.nextClassCard, { borderLeftColor: "#4f46e5" }]}>
                <Text style={[styles.sectionHeader, { color: "#4f46e5" }]}>NEXT CLASS</Text>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                  <View style={{ alignItems: "flex-start" }}>
                    <Text style={styles.timeText}>{nextClass.startTime} - {nextClass.endTime}</Text>
                    <Text style={styles.courseTitle}>{nextClass.courseTitle}</Text>
                    <Text style={styles.roomText}>Venue: {nextClass.roomName} • 2nd Year</Text>
                  </View>
                  <View style={[styles.mapIconCircle, { backgroundColor: "#eef2ff" }]}>
                    <Ionicons name="map-outline" size={22} color="#4f46e5" />
                  </View>
                </View>
              </View>
            ) : (
              <View style={styles.nextClassCard}>
                <Text style={styles.sectionHeader}>NEXT CLASS</Text>
                <Text style={styles.courseTitle}>No Scheduled Classes Today</Text>
              </View>
            )}

            <TouchableOpacity
              onPress={() => setActiveTab("timetable")}
              style={[styles.saveBtn, { backgroundColor: "#4f46e5", marginTop: 8 }]}
            >
              <Text style={styles.saveBtnText}>View Full Timetable</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ========================================== */}
        {/* TIMETABLE TAB                              */}
        {/* ========================================== */}
        {activeTab === "timetable" && (
          <View>
            <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <Text style={styles.tabHeadingTitle}>My Timetable</Text>
              <View style={{ flexDirection: "row", gap: 8 }}>
                <TouchableOpacity style={styles.bellBtn} onPress={() => setIsPrintPreviewOpen(true)}>
                  <Ionicons name="document-text-outline" size={18} color="#475569" />
                </TouchableOpacity>
                {userRole === "lecturer" && (
                  <TouchableOpacity style={styles.bellBtn}>
                    <Ionicons name="funnel-outline" size={18} color="#475569" />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Stepper view selection segment tabs */}
            <View style={styles.stepperContainer}>
              <TouchableOpacity
                style={[styles.stepperBtn, timetableViewMode === "week" && styles.stepperBtnActive]}
                onPress={() => setTimetableViewMode("week")}
              >
                <Text style={[styles.stepperBtnText, timetableViewMode === "week" && styles.stepperTextActive]}>Week View</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.stepperBtn, timetableViewMode === "day" && styles.stepperBtnActive]}
                onPress={() => setTimetableViewMode("day")}
              >
                <Text style={[styles.stepperBtnText, timetableViewMode === "day" && styles.stepperTextActive]}>Day View</Text>
              </TouchableOpacity>
            </View>

            {/* Weekly calendar date ranges display */}
            <View style={styles.dateSelectorRow}>
              <TouchableOpacity
                onPress={() => {
                  const d = new Date(selectedCalendarDate);
                  if (timetableViewMode === "week") {
                    d.setDate(d.getDate() - 7);
                  } else {
                    d.setDate(d.getDate() - 1);
                  }
                  setSelectedCalendarDate(d);
                }}
              >
                <Ionicons name="chevron-back" size={18} color="#64748b" />
              </TouchableOpacity>
              <Text style={styles.dateRangeLabel}>
                {timetableViewMode === "week"
                  ? getWeekRangeLabel(selectedCalendarDate)
                  : getDayLabel(selectedCalendarDate)}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  const d = new Date(selectedCalendarDate);
                  if (timetableViewMode === "week") {
                    d.setDate(d.getDate() + 7);
                  } else {
                    d.setDate(d.getDate() + 1);
                  }
                  setSelectedCalendarDate(d);
                }}
              >
                <Ionicons name="chevron-forward" size={18} color="#64748b" />
              </TouchableOpacity>
            </View>

            {/* Mode 1: Week View Grid Display */}
            {timetableViewMode === "week" && (
              <View style={styles.weeklyGridWrapper}>
                {/* Horizontal days headers */}
                <View style={styles.weeklyHeaderRow}>
                  <View style={{ width: 45 }} />
                  {daysOfWeek.map((day) => (
                    <View key={day} style={styles.weeklyHeaderCell}>
                      <Text style={styles.dayShortName}>{day.substring(0, 3)}</Text>
                      <Text style={styles.dayDateNumber}>
                        {getDayOfMonthFor(selectedCalendarDate, day)}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Vertical Time Rows */}
                {timeSlotsRow.map((slot) => (
                  <View key={slot.start} style={styles.weeklyGridRow}>
                    {/* Left time label */}
                    <View style={styles.timeLabelCell}>
                      <Text style={styles.timeLabelText}>{slot.timeLabel}</Text>
                    </View>

                    {/* Check cells for Monday to Friday */}
                    {daysOfWeek.map((day) => {
                      // Find course slot matching day & startTime
                      const currentActiveEntries = userRole === "student" ? studentEntries : lecturerEntries;
                      const cellEntry = currentActiveEntries.find(
                        (e) => e.day === day && e.startTime === slot.start
                      );

                      if (cellEntry) {
                        return (
                          <TouchableOpacity
                            key={day}
                            onPress={() => setSelectedEntry(cellEntry)}
                            style={[
                              styles.gridBlockCellActive,
                              {
                                backgroundColor: getGridColor(cellEntry.courseCode),
                                borderLeftColor: getGridBorderColor(cellEntry.courseCode),
                              },
                            ]}
                          >
                            <Text style={styles.gridBlockCode} numberOfLines={1}>
                              {cellEntry.courseCode}
                            </Text>
                            <Text style={styles.gridBlockRoom} numberOfLines={1}>
                              {cellEntry.roomName}
                            </Text>
                          </TouchableOpacity>
                        );
                      }

                      return <View key={day} style={styles.gridBlockCellEmpty} />;
                    })}
                  </View>
                ))}
              </View>
            )}

            {/* Mode 2: Day View List Display */}
            {timetableViewMode === "day" && (
              <View>
                {dayEntries.length === 0 ? (
                  <Text style={styles.emptyText}>No classes scheduled for this day.</Text>
                ) : (
                  dayEntries.map((item) => (
                    <TouchableOpacity
                      key={item._id}
                      style={[styles.dayClassCard, { borderLeftColor: getGridBorderColor(item.courseCode) }]}
                      onPress={() => setSelectedEntry(item)}
                    >
                      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                        <View style={{ alignItems: "flex-start" }}>
                          <Text style={styles.dayClassTime}>{item.startTime} - {item.endTime}</Text>
                          <Text style={styles.dayClassTitle}>{item.courseTitle}</Text>
                          <Text style={styles.dayClassDesc}>
                            {item.roomName} • {userRole === "student" ? item.lecturerName : `${item.levelName} • ${item.departmentCode}`}
                          </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color="#94a3b8" />
                      </View>
                    </TouchableOpacity>
                  ))
                )}
              </View>
            )}
          </View>
        )}

        {/* ========================================== */}
        {/* CLASSES TAB - LECTURER ONLY                */}
        {/* ========================================== */}
        {activeTab === "classes" && userRole === "lecturer" && (
          <View>
            <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <Text style={styles.tabHeadingTitle}>My Classes</Text>
              <TouchableOpacity style={styles.bellBtn}>
                <Ionicons name="search-outline" size={18} color="#475569" />
              </TouchableOpacity>
            </View>

            {/* Filter Tabs Current Previous All */}
            <View style={styles.stepperContainer}>
              <TouchableOpacity style={[styles.stepperBtn, styles.stepperBtnActive]}><Text style={[styles.stepperBtnText, styles.stepperTextActive]}>Current</Text></TouchableOpacity>
              <TouchableOpacity style={styles.stepperBtn}><Text style={styles.stepperBtnText}>Previous</Text></TouchableOpacity>
              <TouchableOpacity style={styles.stepperBtn}><Text style={styles.stepperBtnText}>All</Text></TouchableOpacity>
            </View>

            {/* Classes listing items */}
            <View style={{ marginTop: 16 }}>
              {lecturerEntries.map((item) => (
                <TouchableOpacity
                  key={item._id}
                  style={styles.classesCard}
                  onPress={() => setSelectedClassDetails(item)}
                >
                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <View style={{ alignItems: "flex-start" }}>
                      <Text style={styles.classesCardTitle}>{item.courseTitle}</Text>
                      <Text style={styles.classesCardSub}>{item.roomName} • {item.levelName} • {item.departmentCode}</Text>
                    </View>
                    <View style={styles.classesSessionBadge}>
                      <Text style={styles.classesSessionBadgeText}>
                        {lecturerEntries.filter((e) => e.courseId === item.courseId).length} Session{lecturerEntries.filter((e) => e.courseId === item.courseId).length !== 1 ? "s" : ""}
                      </Text>
                      <Text style={styles.classesSessionBadgeSub}>This Week</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* ========================================== */}
        {/* NOTICES TAB                                */}
        {/* ========================================== */}
        {activeTab === "notices" && (
          <View>
            <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <Text style={styles.tabHeadingTitle}>Notices</Text>
              <TouchableOpacity style={styles.bellBtn}>
                <Ionicons name="search-outline" size={18} color="#475569" />
              </TouchableOpacity>
            </View>

            {/* Scrollable Notice Filter chips */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.noticeFilterRow}>
              {(() => {
                const categories: ("All" | "General" | "Academic" | "Exams" | "Department")[] = [
                  "All",
                  "General",
                  "Academic",
                  "Exams",
                  "Department"
                ];
                return categories.map((cat) => {
                  const isSelected = noticeFilter === cat;
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.noticeChip, isSelected && styles.noticeChipActive]}
                      onPress={() => setNoticeFilter(cat)}
                    >
                      <Text style={[styles.noticeChipText, isSelected && styles.textWhite]}>{cat}</Text>
                    </TouchableOpacity>
                  );
                });
              })()}
            </ScrollView>

            {/* Notices Cards Feed list */}
            <View style={{ marginTop: 16 }}>
              {filteredNotices.length === 0 ? (
                <Text style={styles.emptyText}>No announcements found in this category.</Text>
              ) : (
                filteredNotices.map((notice) => (
                  <View key={notice._id} style={styles.noticeItemCard}>
                    <View style={{ flexDirection: "row", gap: 14 }}>
                      <View style={[styles.noticeIconCircle, { backgroundColor: notice.category === "Exams" ? "#f3e8ff" : notice.category === "Academic" ? "#e6fbf3" : "#fffbeb" }]}>
                        <Ionicons
                          name={notice.category === "Exams" ? "document-text-outline" : notice.category === "Academic" ? "school-outline" : "chatbubble-outline"}
                          size={18}
                          color={notice.category === "Exams" ? "#a855f7" : notice.category === "Academic" ? "#10b981" : "#f59e0b"}
                        />
                      </View>
                      <View style={{ flex: 1, alignItems: "flex-start" }}>
                        <Text style={styles.noticeItemTitle}>{notice.title}</Text>
                        <Text style={styles.noticeItemContent}>{notice.content}</Text>
                        <Text style={styles.noticeItemMeta}>
                          {new Date(notice.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} • {notice.category}
                        </Text>
                      </View>
                    </View>
                  </View>
                ))
              )}
            </View>
          </View>
        )}

        {/* ========================================== */}
        {/* PROFILE TAB                                */}
        {/* ========================================== */}
        {activeTab === "profile" && (
          <View>
            <View style={{ display: "flex", flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <Text style={styles.tabHeadingTitle}>My Profile</Text>
              <TouchableOpacity style={styles.bellBtn} onPress={() => setIsProfileOpen(true)}>
                <Ionicons name="create-outline" size={18} color="#475569" />
              </TouchableOpacity>
            </View>

            {/* Profile Avatar Card */}
            <View style={styles.profileAvatarCard}>
              <View style={styles.avatarImagePlaceholder}>
                <Ionicons name="person" size={54} color="#ffffff" />
              </View>
              <Text style={styles.profileCardName}>
                {userProfile?.fullName || (userRole === "student" ? "Daniel Johnson" : "Dr. John Doe")}
              </Text>
              <Text style={styles.profileCardRole}>
                {userRole === "student" ? `${userProfile?.levelName || "ND II"} Student` : "Senior Lecturer"}
              </Text>
            </View>

            {/* Info table list card */}
            <View style={styles.profileInfoListCard}>
              <View style={styles.profileInfoRow}>
                <Text style={styles.profileInfoLabel}>{userRole === "student" ? "Matric Number" : "Staff ID"}</Text>
                <Text style={styles.profileInfoValue}>
                  {userRole === "student"
                    ? (userProfile?.matricNumber || "HTU/CSC/21/0456")
                    : (userProfile?.staffId || "HTU/LCT/15/0032")}
                </Text>
              </View>

              <View style={styles.profileInfoRow}>
                <Text style={styles.profileInfoLabel}>Department</Text>
                <Text style={styles.profileInfoValue}>
                  {userProfile?.departmentName || "Computer Science"}
                </Text>
              </View>

              {userRole === "student" ? (
                <View style={styles.profileInfoRow}>
                  <Text style={styles.profileInfoLabel}>Level</Text>
                  <Text style={styles.profileInfoValue}>
                    {userProfile?.levelName || "ND II"}
                  </Text>
                </View>
              ) : (
                <View style={styles.profileInfoRow}>
                  <Text style={styles.profileInfoLabel}>Qualification</Text>
                  <Text style={styles.profileInfoValue}>PhD in Computer Science</Text>
                </View>
              )}

              <View style={styles.profileInfoRow}>
                <Text style={styles.profileInfoLabel}>Email</Text>
                <Text style={styles.profileInfoValue}>
                  {userProfile?.email || (userRole === "student" ? "daniel.johnson@hope.edu.ng" : "john.doe@hope.edu.ng")}
                </Text>
              </View>

              <View style={styles.profileInfoRow}>
                <Text style={styles.profileInfoLabel}>Phone</Text>
                <Text style={styles.profileInfoValue}>
                  {userProfile?.phone || (userRole === "student" ? "0803 123 4567" : "0803 456 7890")}
                </Text>
              </View>
            </View>

            {/* Settings Trigger Buttons */}
            <TouchableOpacity style={styles.settingsTriggerButton} onPress={() => setIsProfileOpen(true)}>
              <Ionicons name="lock-closed-outline" size={16} color="#64748b" style={{ marginRight: 12 }} />
              <Text style={{ fontSize: 13, fontWeight: "600", color: "#334155" }}>Change Login Password</Text>
              <Ionicons name="chevron-forward" size={16} color="#cbd5e1" style={{ marginLeft: "auto" }} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.settingsTriggerButton}>
              <Ionicons name="notifications-outline" size={16} color="#64748b" style={{ marginRight: 12 }} />
              <Text style={{ fontSize: 13, fontWeight: "600", color: "#334155" }}>Notification Settings</Text>
              <Ionicons name="chevron-forward" size={16} color="#cbd5e1" style={{ marginLeft: "auto" }} />
            </TouchableOpacity>

            {/* Logout button */}
            <TouchableOpacity onPress={handleLogout} style={[styles.logoutButton, { marginTop: 24 }]}>
              <Text style={styles.logoutButtonText}>Log Out</Text>
            </TouchableOpacity>
          </View>
        )}

      </ScrollView>

      {/* ========================================== */}
      {/* MODAL 1: SCHEDULE SLOT DETAIL DRAWER       */}
      {/* ========================================== */}
      <Modal
        visible={selectedEntry !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelectedEntry(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Class Details</Text>
              <TouchableOpacity onPress={() => setSelectedEntry(null)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            {selectedEntry && (
              <ScrollView contentContainerStyle={{ paddingVertical: 10, alignItems: "flex-start" }}>
                <View style={{ borderLeftWidth: 4, borderLeftColor: "#2563eb", paddingLeft: 12, marginBottom: 20, alignItems: "flex-start" }}>
                  <Text style={{ fontSize: 20, fontWeight: "700", color: "#0f172a" }}>{selectedEntry.courseTitle}</Text>
                  <Text style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>{selectedEntry.roomName}</Text>
                </View>

                <View style={styles.profileDetails}>
                  <Text style={styles.detailLabel}>Course Code</Text>
                  <Text style={styles.detailValue}>{selectedEntry.courseCode}</Text>

                  <Text style={styles.detailLabel}>Lecturer</Text>
                  <Text style={styles.detailValue}>{selectedEntry.lecturerName}</Text>

                  <Text style={styles.detailLabel}>Scheduled Day</Text>
                  <Text style={styles.detailValue}>{selectedEntry.day}</Text>

                  <Text style={styles.detailLabel}>Class Hours</Text>
                  <Text style={styles.detailValue}>{selectedEntry.startTime} - {selectedEntry.endTime}</Text>

                  <Text style={styles.detailLabel}>Room / Venue</Text>
                  <Text style={styles.detailValue}>{selectedEntry.roomName} (Capacity: {selectedEntry.roomCapacity})</Text>

                  <Text style={styles.detailLabel}>Course Credits</Text>
                  <Text style={styles.detailValue}>{selectedEntry.courseCredit} Units</Text>

                  <Text style={styles.detailLabel}>Course Description</Text>
                  <Text style={{ fontSize: 13, color: "#475569", lineHeight: 18, fontWeight: "500", marginTop: 4 }}>
                    Study of data organization, storage, manipulation, and core computational complexity parameters.
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => setSelectedEntry(null)}
                  style={[styles.saveBtn, { width: "100%", backgroundColor: "#0f172a" }]}
                >
                  <Text style={styles.saveBtnText}>Close Details</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* ========================================== */}
      {/* MODAL 2: STUDENT EXAM TIMETABLE            */}
      {/* ========================================== */}
      <Modal
        visible={isExamsModalOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsExamsModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Examination Timetable</Text>
              <TouchableOpacity onPress={() => setIsExamsModalOpen(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
              <Text style={{ fontSize: 12, fontWeight: "700", color: "#64748b", textTransform: "uppercase", marginBottom: 12, textAlign: "left" }}>
                First Semester Examination 2023/2024 Session
              </Text>

              {examsList && examsList.length > 0 ? (
                examsList.map((exam) => (
                  <View key={exam._id} style={styles.noticeItemCard}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                      <View style={styles.examDateBlock}>
                        <Text style={styles.examDateNum}>{exam.dateText.split(" ")[0]}</Text>
                        <Text style={styles.examDateMonth}>{exam.dateText.split(" ")[1]}</Text>
                      </View>
                      <View style={{ flex: 1, alignItems: "flex-start" }}>
                        <Text style={styles.noticeItemTitle}>{exam.courseTitle}</Text>
                        <Text style={styles.noticeItemContent}>{exam.timeText}</Text>
                        <Text style={styles.noticeItemMeta}>{exam.venue} • {exam.courseCode}</Text>
                      </View>
                    </View>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyText}>No exams scheduled yet.</Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ========================================== */}
      {/* MODAL 3: LECTURER CLASS DETAILS DRAWER    */}
      {/* ========================================== */}
      <Modal
        visible={selectedClassDetails !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSelectedClassDetails(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Class Details</Text>
              <TouchableOpacity onPress={() => setSelectedClassDetails(null)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            {selectedClassDetails && (
              <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
                <View style={{ borderLeftWidth: 4, borderLeftColor: "#4f46e5", paddingLeft: 12, marginBottom: 20, alignItems: "flex-start" }}>
                  <Text style={{ fontSize: 18, fontWeight: "700", color: "#0f172a" }}>{selectedClassDetails.courseTitle}</Text>
                  <Text style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>{selectedClassDetails.roomName} • Active</Text>
                </View>

                <View style={styles.profileDetails}>
                  <Text style={styles.detailLabel}>Course Code</Text>
                  <Text style={styles.detailValue}>{selectedClassDetails.courseCode}</Text>

                  <Text style={styles.detailLabel}>Programme</Text>
                  <Text style={styles.detailValue}>{selectedClassDetails.departmentName}</Text>

                  <Text style={styles.detailLabel}>Student Level</Text>
                  <Text style={styles.detailValue}>{selectedClassDetails.levelName} (200 Level)</Text>

                  <Text style={styles.detailLabel}>Semester</Text>
                  <Text style={styles.detailValue}>First Semester, 2023/2024</Text>

                  <Text style={styles.detailLabel}>Enrolled Students</Text>
                  <Text style={styles.detailValue}>45 Students</Text>

                  <Text style={styles.detailLabel}>Credit Unit</Text>
                  <Text style={styles.detailValue}>{selectedClassDetails.courseCredit} Units</Text>
                </View>

                <View style={{ flexDirection: "row", gap: 12, marginTop: 8 }}>
                  <TouchableOpacity
                    style={[styles.saveBtn, { flex: 1, backgroundColor: "#ffffff", borderWidth: 1, borderColor: "#cbd5e1" }]}
                    onPress={() => {
                      setSelectedClassDetails(null);
                      setActiveTab("timetable");
                    }}
                  >
                    <Text style={[styles.saveBtnText, { color: "#334155" }]}>View Timetable</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.saveBtn, { flex: 1, backgroundColor: "#4f46e5" }]}
                    onPress={() => {
                      setViewingClassStudents(selectedClassDetails);
                      setSelectedClassDetails(null);
                    }}
                  >
                    <Text style={styles.saveBtnText}>View Students</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* ========================================== */}
      {/* MODAL 4: LECTURER STUDENT LIST DRAWER     */}
      {/* ========================================== */}
      <Modal
        visible={viewingClassStudents !== null}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setViewingClassStudents(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Students List</Text>
              <TouchableOpacity onPress={() => setViewingClassStudents(null)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            {viewingClassStudents && (
              <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
                <Text style={{ fontSize: 13, fontWeight: "700", color: "#4f46e5", marginBottom: 12, textAlign: "left" }}>
                  {viewingClassStudents.courseTitle} ({viewingClassStudents.roomName})
                </Text>

                <View style={{ flexDirection: "row", justifyContent: "space-between", backgroundColor: "#f8fafc", padding: 12, borderRadius: 10, marginBottom: 16 }}>
                  <Text style={{ fontSize: 12, fontWeight: "700", color: "#64748b" }}>Total Enrolled: 45</Text>
                  <Text style={{ fontSize: 12, fontWeight: "700", color: "#64748b" }}>Present Today: —</Text>
                </View>

                {/* Search input mock */}
                <TextInput
                  placeholder="Search students by name or matric..."
                  style={[styles.textInput, { marginBottom: 16 }]}
                />

                {/* Seeding student list cards */}
                {[
                  { id: 1, name: "Adamu Ibrahim", matric: "HTU/CSE/21/001" },
                  { id: 2, name: "Bello Fatima", matric: "HTU/CSE/21/002" },
                  { id: 3, name: "Chinedu Peter", matric: "HTU/CSE/21/003" },
                  { id: 4, name: "David Grace", matric: "HTU/CSE/21/004" },
                  { id: 5, name: "Eze Samuel", matric: "HTU/CSE/21/005" },
                ].map((s) => (
                  <View key={s.id} style={styles.upcomingItem}>
                    <View style={styles.avatarImagePlaceholderSmall}>
                      <Ionicons name="person" size={14} color="#ffffff" />
                    </View>
                    <View style={{ flex: 1, marginLeft: 14, alignItems: "flex-start" }}>
                      <Text style={[styles.upcomingTitle, { fontSize: 13 }]}>{s.name}</Text>
                      <Text style={styles.upcomingSub}>{s.matric}</Text>
                    </View>
                    <Ionicons name="ellipse-outline" size={16} color="#cbd5e1" />
                  </View>
                ))}

                <TouchableOpacity
                  onPress={() => alert("Roster spreadsheet exported successfully")}
                  style={[styles.saveBtn, { backgroundColor: "#6366f1", marginTop: 16, flexDirection: "row", alignItems: "center" }]}
                >
                  <Ionicons name="download-outline" size={16} color="#ffffff" style={{ marginRight: 8 }} />
                  <Text style={styles.saveBtnText}>Export List</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* ========================================== */}
      {/* MODAL 5: CHANGE PASSWORD DRAWER           */}
      {/* ========================================== */}
      <Modal
        visible={isProfileOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsProfileOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Change Login Password</Text>
              <TouchableOpacity onPress={() => setIsProfileOpen(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
              <View style={styles.passwordForm}>
                {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}
                {successMsg ? <Text style={styles.successText}>{successMsg}</Text> : null}

                <Text style={styles.inputLabel}>Current Password</Text>
                <TextInput
                  secureTextEntry
                  style={styles.textInput}
                  placeholder="••••••••"
                  value={oldPassword}
                  onChangeText={setOldPassword}
                />

                <Text style={styles.inputLabel}>New Password</Text>
                <TextInput
                  secureTextEntry
                  style={styles.textInput}
                  placeholder="••••••••"
                  value={newPassword}
                  onChangeText={setNewPassword}
                />

                <Text style={styles.inputLabel}>Confirm New Password</Text>
                <TextInput
                  secureTextEntry
                  style={styles.textInput}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                />

                <TouchableOpacity style={[styles.saveBtn, { backgroundColor: userRole === "lecturer" ? "#4f46e5" : "#2563eb" }]} onPress={handleSavePassword}>
                  <Text style={styles.saveBtnText}>Save Password</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ========================================== */}
      {/* MODAL 6: IN-APP NOTIFICATIONS DRAWER       */}
      {/* ========================================== */}
      <Modal
        visible={isNotificationsModalOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsNotificationsModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>In-App Notifications</Text>
              <TouchableOpacity onPress={() => setIsNotificationsModalOpen(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
              {notificationsList && notificationsList.length > 0 ? (
                notificationsList.map((notif) => {
                  const isUnread = !notif.isRead;
                  return (
                    <TouchableOpacity
                      key={notif._id}
                      style={[
                        styles.noticeItemCard,
                        isUnread && { backgroundColor: "#eff6ff", borderColor: "#bfdbfe" },
                      ]}
                      onPress={async () => {
                        if (isUnread && token) {
                          try {
                            await markNotificationAsReadMutation({ token, id: notif._id });
                          } catch (e) {}
                        }
                      }}
                    >
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                        <View
                          style={[
                            styles.noticeIconCircle,
                            {
                              backgroundColor: notif.title.includes("Security") ? "#fee2e2" : "#e0f2fe",
                            },
                          ]}
                        >
                          <Ionicons
                            name={notif.title.includes("Security") ? "lock-closed-outline" : "information-circle-outline"}
                            size={18}
                            color={notif.title.includes("Security") ? "#ef4444" : "#0284c7"}
                          />
                        </View>
                        <View style={{ flex: 1, alignItems: "flex-start" }}>
                          <View style={{ flexDirection: "row", justifyContent: "space-between", width: "100%", alignItems: "center" }}>
                            <Text style={[styles.noticeItemTitle, isUnread && { color: "#1e3a8a", fontWeight: "900" }]}>
                              {notif.title}
                            </Text>
                            {isUnread && (
                              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: "#2563eb" }} />
                            )}
                          </View>
                          <Text style={[styles.noticeItemContent, isUnread && { color: "#1e40af" }]}>
                            {notif.message}
                          </Text>
                          <Text style={styles.noticeItemMeta}>
                            {new Date(notif.createdAt).toLocaleDateString("en-US", {
                              day: "numeric",
                              month: "short",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </Text>
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })
              ) : (
                <Text style={styles.emptyText}>No notifications found.</Text>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* ========================================== */}
      {/* MODAL 7: TIMETABLE PDF PRINT PREVIEW       */}
      {/* ========================================== */}
      <Modal
        visible={isPrintPreviewOpen}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsPrintPreviewOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalContent, { maxHeight: "92%" }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Timetable Preview</Text>
              <View style={{ flexDirection: "row", gap: 12, alignItems: "center" }}>
                <TouchableOpacity onPress={() => alert("Sharing timetable link...")}>
                  <Ionicons name="share-social-outline" size={20} color="#64748b" />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setIsPrintPreviewOpen(false)}>
                  <Ionicons name="close" size={24} color="#64748b" />
                </TouchableOpacity>
              </View>
            </View>

            <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
              {/* Paper Document Container style */}
              <View
                style={{
                  backgroundColor: "#ffffff",
                  borderWidth: 1,
                  borderColor: "#cbd5e1",
                  borderRadius: 8,
                  padding: 16,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.05,
                  shadowRadius: 5,
                  elevation: 2,
                  marginBottom: 20,
                  alignItems: "stretch",
                }}
              >
                {/* Header */}
                <Text style={{ fontSize: 13, fontWeight: "900", color: "#1e293b", textAlign: "center", textTransform: "uppercase" }}>
                  Hope Tech University
                </Text>
                <Text style={{ fontSize: 11, fontWeight: "700", color: "#475569", textAlign: "center", textTransform: "uppercase", marginTop: 2 }}>
                  {userRole === "student" ? "Student" : "Lecturer"} Timetable
                </Text>
                <Text style={{ fontSize: 9, fontWeight: "600", color: "#94a3b8", textAlign: "center", marginTop: 2 }}>
                  First Semester, 2023/2024
                </Text>

                {/* Divider */}
                <View style={{ height: 1, backgroundColor: "#e2e8f0", marginVertical: 12 }} />

                {/* Metadata Info */}
                <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 8, marginBottom: 12 }}>
                  <View style={{ minWidth: "45%", alignItems: "flex-start" }}>
                    <Text style={{ fontSize: 8, fontWeight: "800", color: "#94a3b8", textTransform: "uppercase" }}>Name</Text>
                    <Text style={{ fontSize: 10, fontWeight: "700", color: "#334155" }}>
                      {userProfile?.fullName || (userRole === "student" ? "Daniel Johnson" : "Dr. John Doe")}
                    </Text>
                  </View>

                  <View style={{ minWidth: "45%", alignItems: "flex-start" }}>
                    <Text style={{ fontSize: 8, fontWeight: "800", color: "#94a3b8", textTransform: "uppercase" }}>
                      {userRole === "student" ? "Matric No" : "Staff ID"}
                    </Text>
                    <Text style={{ fontSize: 10, fontWeight: "700", color: "#334155" }}>
                      {userRole === "student"
                        ? (userProfile?.matricNumber || "HTU/CSC/21/0456")
                        : (userProfile?.staffId || "HTU/LCT/15/0032")}
                    </Text>
                  </View>

                  <View style={{ minWidth: "45%", alignItems: "flex-start", marginTop: 6 }}>
                    <Text style={{ fontSize: 8, fontWeight: "800", color: "#94a3b8", textTransform: "uppercase" }}>Department</Text>
                    <Text style={{ fontSize: 10, fontWeight: "700", color: "#334155" }}>
                      {userProfile?.departmentName || "Computer Science"}
                    </Text>
                  </View>

                  {userRole === "student" && (
                    <View style={{ minWidth: "45%", alignItems: "flex-start", marginTop: 6 }}>
                      <Text style={{ fontSize: 8, fontWeight: "800", color: "#94a3b8", textTransform: "uppercase" }}>Level</Text>
                      <Text style={{ fontSize: 10, fontWeight: "700", color: "#334155" }}>
                        {userProfile?.levelName || "ND II"}
                      </Text>
                    </View>
                  )}
                </View>

                {/* Matrix Grid Table */}
                <View style={{ borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 4, overflow: "hidden" }}>
                  {/* Headers row */}
                  <View style={{ flexDirection: "row", backgroundColor: "#f8fafc", borderBottomWidth: 1, borderBottomColor: "#cbd5e1" }}>
                    <Text style={{ flex: 1.2, fontSize: 8, fontWeight: "800", color: "#475569", padding: 6, textAlign: "center", borderRightWidth: 1, borderRightColor: "#cbd5e1" }}>Time</Text>
                    {daysOfWeek.map((day) => (
                      <Text key={day} style={{ flex: 1, fontSize: 8, fontWeight: "800", color: "#475569", padding: 6, textAlign: "center", borderRightWidth: 1, borderRightColor: "#cbd5e1" }}>
                        {day.substring(0, 3)}
                      </Text>
                    ))}
                  </View>

                  {/* Rows */}
                  {timeSlotsRow.map((slot) => (
                    <View key={slot.start} style={{ flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#cbd5e1", minHeight: 36, alignItems: "center" }}>
                      {/* Slot range */}
                      <Text style={{ flex: 1.2, fontSize: 7, fontWeight: "700", color: "#64748b", padding: 4, textAlign: "center", borderRightWidth: 1, borderRightColor: "#cbd5e1" }}>
                        {slot.start.split(" ")[0]} - {slot.end.split(" ")[0]}
                      </Text>

                      {daysOfWeek.map((day) => {
                        const currentActiveEntries = userRole === "student" ? studentEntries : lecturerEntries;
                        const cellEntry = currentActiveEntries.find(
                          (e) => e.day === day && e.startTime === slot.start
                        );

                        return (
                          <Text
                            key={day}
                            style={{
                              flex: 1,
                              fontSize: 7,
                              fontWeight: cellEntry ? "800" : "400",
                              color: cellEntry ? "#2563eb" : "#94a3b8",
                              padding: 4,
                              textAlign: "center",
                              borderRightWidth: 1,
                              borderRightColor: "#cbd5e1",
                            }}
                          >
                            {cellEntry ? cellEntry.courseCode : "—"}
                          </Text>
                        );
                      })}
                    </View>
                  ))}
                </View>

                {/* Footer notes */}
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 16, alignItems: "center" }}>
                  <Text style={{ fontSize: 7, fontWeight: "600", color: "#94a3b8" }}>
                    Generated: {getFormattedDate()}
                  </Text>
                  <Text style={{ fontSize: 7, fontWeight: "600", color: "#94a3b8" }}>
                    Page 1 of 1
                  </Text>
                </View>
              </View>

              {/* Download Button */}
              <TouchableOpacity
                onPress={() => alert("Timetable PDF downloaded to storage successfully!")}
                style={[styles.saveBtn, { backgroundColor: userRole === "lecturer" ? "#4f46e5" : "#2563eb", marginBottom: 12, flexDirection: "row", alignItems: "center" }]}
              >
                <Ionicons name="download-outline" size={16} color="#ffffff" style={{ marginRight: 6 }} />
                <Text style={styles.saveBtnText}>Download PDF</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Dynamic Tab Bar controller */}
      <FloatingTabBar role={userRole === "admin" ? "student" : userRole} activeTab={activeTab} onTabChange={setActiveTab} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 110,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    marginTop: 10,
  },
  greeting: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0f172a",
    letterSpacing: -0.5,
  },
  greetingSubName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
    letterSpacing: -0.5,
    marginTop: 2,
  },
  subGreeting: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 4,
    fontWeight: "600",
  },
  bellBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  todayBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 20,
  },
  todayBannerText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#334155",
    marginLeft: 10,
  },
  nextClassCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    borderLeftWidth: 5,
    borderLeftColor: "#2563eb",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.02,
    shadowRadius: 10,
    elevation: 2,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  sectionHeader: {
    fontSize: 10,
    fontWeight: "800",
    color: "#2563eb",
    letterSpacing: 1.5,
    marginBottom: 10,
    textAlign: "left",
  },
  timeText: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "700",
    marginBottom: 4,
  },
  courseTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  roomText: {
    fontSize: 13,
    color: "#475569",
    fontWeight: "700",
  },
  mapIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#eff6ff",
    alignItems: "center",
    justifyContent: "center",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 14,
    textAlign: "left",
    letterSpacing: -0.2,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  gridCard: {
    width: "48%",
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  gridIconWrapper: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  gridLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#1e293b",
  },
  upcomingItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    marginBottom: 10,
  },
  upcomingTime: {
    fontSize: 12,
    fontWeight: "800",
    color: "#2563eb",
  },
  upcomingTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
  },
  upcomingSub: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
    fontWeight: "500",
  },
  emptyText: {
    fontSize: 12,
    color: "#94a3b8",
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: 12,
  },

  // --- Lecturer Overview Badge Styles ---
  overviewStatsContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  statBadgeCard: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderLeftWidth: 4,
    borderRadius: 12,
    padding: 12,
    alignItems: "flex-start",
  },
  statIconBadgeCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  statBadgeValue: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0f172a",
  },
  statBadgeLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#64748b",
    marginTop: 2,
  },

  // --- Timetable & Tabs Titles ---
  tabHeadingTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
    letterSpacing: -0.5,
  },
  tabSubHeadingTitle: {
    fontSize: 13,
    color: "#64748b",
    fontWeight: "600",
  },
  stepperContainer: {
    flexDirection: "row",
    backgroundColor: "#e2e8f0",
    borderRadius: 10,
    padding: 3,
    marginBottom: 16,
  },
  stepperBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  stepperBtnActive: {
    backgroundColor: "#ffffff",
  },
  stepperBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748b",
  },
  stepperTextActive: {
    color: "#0f172a",
  },
  dateSelectorRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 10,
    marginBottom: 16,
  },
  dateRangeLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: "#334155",
  },

  // --- Weekly Grid Matrix Display ---
  weeklyGridWrapper: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    overflow: "hidden",
  },
  weeklyHeaderRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    backgroundColor: "#f8fafc",
  },
  weeklyHeaderCell: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderLeftWidth: 1,
    borderLeftColor: "#e2e8f0",
  },
  dayShortName: {
    fontSize: 9,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
  },
  dayDateNumber: {
    fontSize: 12,
    fontWeight: "800",
    color: "#1e293b",
    marginTop: 2,
  },
  weeklyGridRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    minHeight: 52,
  },
  timeLabelCell: {
    width: 45,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8fafc",
  },
  timeLabelText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#64748b",
  },
  gridBlockCellEmpty: {
    flex: 1,
    borderLeftWidth: 1,
    borderLeftColor: "#e2e8f0",
  },
  gridBlockCellActive: {
    flex: 1,
    borderLeftWidth: 4,
    padding: 4,
    margin: 1,
    borderRadius: 4,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  gridBlockCode: {
    fontSize: 9,
    fontWeight: "800",
    color: "#1e293b",
  },
  gridBlockRoom: {
    fontSize: 8,
    color: "#64748b",
    fontWeight: "700",
    marginTop: 2,
  },

  // --- Day View Class Card ---
  dayClassCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderLeftWidth: 5,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
  },
  dayClassTime: {
    fontSize: 11,
    fontWeight: "800",
    color: "#64748b",
    marginBottom: 2,
  },
  dayClassTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 4,
  },
  dayClassDesc: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "600",
  },

  // --- Classes Screen Cards ---
  classesCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  classesCardTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0f172a",
    letterSpacing: -0.1,
  },
  classesCardSub: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "600",
    marginTop: 4,
  },
  classesSessionBadge: {
    backgroundColor: "#e6fbf3",
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 8,
    alignItems: "center",
  },
  classesSessionBadgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#10b981",
  },
  classesSessionBadgeSub: {
    fontSize: 8,
    fontWeight: "600",
    color: "#10b981",
    marginTop: 2,
  },

  // --- Notices Tab Chips and Cards ---
  noticeFilterRow: {
    gap: 8,
    paddingRight: 10,
  },
  noticeChip: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 9999,
  },
  noticeChipActive: {
    backgroundColor: "#0f172a",
    borderColor: "#0f172a",
  },
  noticeChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#475569",
  },
  noticeItemCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
  },
  noticeIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  noticeItemTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0f172a",
    letterSpacing: -0.1,
  },
  noticeItemContent: {
    fontSize: 12,
    color: "#475569",
    marginTop: 4,
    fontWeight: "500",
    lineHeight: 16,
  },
  noticeItemMeta: {
    fontSize: 9,
    fontWeight: "700",
    color: "#94a3b8",
    marginTop: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },

  // --- Profile / settings layouts ---
  profileAvatarCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
    marginBottom: 16,
  },
  avatarImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarImagePlaceholderSmall: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
  },
  profileCardName: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0f172a",
  },
  profileCardRole: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "600",
    marginTop: 4,
  },
  profileInfoListCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 18,
    padding: 16,
    marginBottom: 16,
  },
  profileInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  profileInfoLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "600",
  },
  profileInfoValue: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1e293b",
  },
  settingsTriggerButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },

  // --- Modals layout styling ---
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.4)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "85%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    paddingBottom: 16,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0f172a",
    letterSpacing: -0.2,
  },
  profileDetails: {
    backgroundColor: "#f8fafc",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#f1f5f9",
    marginBottom: 20,
    width: "100%",
  },
  detailLabel: {
    fontSize: 10,
    fontWeight: "800",
    color: "#94a3b8",
    textTransform: "uppercase",
    marginBottom: 4,
    textAlign: "left",
  },
  detailValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#334155",
    marginBottom: 12,
    textAlign: "left",
  },
  passwordForm: {
    // Base layout container
  },
  textWhite: {
    color: "#ffffff",
  },
  errorText: {
    color: "#ef4444",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 12,
    textAlign: "left",
  },
  successText: {
    color: "#108861",
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 12,
    textAlign: "left",
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#475569",
    marginBottom: 6,
    textAlign: "left",
  },
  textInput: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 10,
    padding: 10,
    fontSize: 13,
    backgroundColor: "#f8fafc",
    marginBottom: 16,
    width: "100%",
  },
  saveBtn: {
    backgroundColor: "#2563eb",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  saveBtnText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "700",
  },
  logoutButton: {
    backgroundColor: "#fee2e2",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#fca5a5",
    width: "100%",
  },
  logoutButtonText: {
    color: "#ef4444",
    fontSize: 14,
    fontWeight: "600",
  },
  examDateBlock: {
    backgroundColor: "#eff6ff",
    borderRadius: 12,
    width: 44,
    height: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  examDateNum: {
    fontSize: 16,
    fontWeight: "800",
    color: "#2563eb",
  },
  examDateMonth: {
    fontSize: 9,
    fontWeight: "700",
    color: "#2563eb",
    textTransform: "uppercase",
  },

  // --- Splash Screen Styles ---
  splashContainer: {
    flex: 1,
    backgroundColor: "#0f172a",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  splashGlass: {
    backgroundColor: "rgba(255, 255, 255, 0.03)",
    borderColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1,
    borderRadius: 30,
    padding: 40,
    width: "100%",
    maxWidth: 320,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
    zIndex: 10,
  },
  splashLogo: {
    width: 80,
    height: 80,
    borderRadius: 22,
    backgroundColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    shadowColor: "#2563eb",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 6,
  },
  splashTitle: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  splashSubtitle: {
    color: "#94a3b8",
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 2,
    marginTop: 4,
    marginBottom: 32,
  },
  splashLoader: {
    marginBottom: 16,
  },
  splashFootnote: {
    color: "#475569",
    fontSize: 11,
    fontWeight: "500",
  },
  glowBubble: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "#1e3a8a",
    filter: "blur(60px)",
    opacity: 0.3,
    bottom: "20%",
    right: "10%",
    zIndex: 1,
  },
});
