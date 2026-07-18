import React from "react";
import { StyleSheet, Text, View, TouchableOpacity, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type TabType = "home" | "timetable" | "classes" | "notices" | "profile" | "explore";

interface FloatingTabBarProps {
  role: "student" | "lecturer";
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export function FloatingTabBar({ role, activeTab, onTabChange }: FloatingTabBarProps) {
  // Define tabs per role
  const tabs: { key: TabType; label: string; icon: any; iconActive: any }[] = [
    {
      key: "home",
      label: "Home",
      icon: "home-outline",
      iconActive: "home",
    },
    {
      key: "timetable",
      label: "Timetable",
      icon: "calendar-outline",
      iconActive: "calendar",
    },
  ];

  if (role === "lecturer") {
    tabs.push({
      key: "classes",
      label: "Classes",
      icon: "book-outline",
      iconActive: "book",
    });
  }

  tabs.push(
    {
      key: "notices",
      label: "Notices",
      icon: "notifications-outline",
      iconActive: "notifications",
    },
    {
      key: "profile",
      label: "Profile",
      icon: "person-outline",
      iconActive: "person",
    }
  );

  return (
    <View style={styles.tabContainer}>
      <View style={styles.innerBar}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.tabButton}
              onPress={() => onTabChange(tab.key)}
            >
              <Ionicons
                name={isActive ? tab.iconActive : tab.icon}
                size={20}
                color={isActive ? "#2563eb" : "#64748b"}
              />
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 100,
  },
  innerBar: {
    flexDirection: "row",
    backgroundColor: "rgba(255, 255, 255, 0.98)",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    paddingVertical: 8,
    paddingHorizontal: 8,
    width: "100%",
    justifyContent: "space-around",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  tabButton: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
    flex: 1,
  },
  tabLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: "#64748b",
    marginTop: 3,
  },
  tabLabelActive: {
    color: "#2563eb",
  },
});
