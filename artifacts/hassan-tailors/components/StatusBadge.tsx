import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useColors } from "@/hooks/useColors";
import { Order } from "@/types";

interface Props {
  status: Order["status"];
  size?: "sm" | "md";
}

export function StatusBadge({ status, size = "md" }: Props) {
  const colors = useColors();

  const config = {
    pending: { label: "Pending", bg: "#fff3cd", text: "#856404" },
    "in-progress": { label: "In Progress", bg: "#cce5ff", text: "#004085" },
    completed: { label: "Completed", bg: "#d4edda", text: "#155724" },
  };

  const { label, bg, text } = config[status];

  return (
    <View style={[styles.badge, { backgroundColor: bg }, size === "sm" && styles.sm]}>
      <Text style={[styles.label, { color: text }, size === "sm" && styles.smText]}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  sm: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  label: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  smText: {
    fontSize: 11,
  },
});
