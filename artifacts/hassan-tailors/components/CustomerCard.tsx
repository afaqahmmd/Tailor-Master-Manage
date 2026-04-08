import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { Customer } from "@/types";
import { StatusBadge } from "./StatusBadge";

interface Props {
  customer: Customer;
  onPress: () => void;
}

export function CustomerCard({ customer, onPress }: Props) {
  const colors = useColors();

  const activeOrders = customer.orders.filter(
    (o) => o.status === "pending" || o.status === "in-progress"
  );
  const latestActiveOrder = activeOrders[activeOrders.length - 1];
  const initials = customer.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
        <Text style={[styles.avatarText, { color: colors.primaryForeground }]}>
          {initials}
        </Text>
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]}>{customer.name}</Text>
        <Text style={[styles.contact, { color: colors.mutedForeground }]}>
          {customer.contact}
        </Text>
        <View style={styles.row}>
          <Feather
            name={customer.deliveryPreference === "delivery" ? "truck" : "package"}
            size={12}
            color={colors.mutedForeground}
          />
          <Text style={[styles.pref, { color: colors.mutedForeground }]}>
            {" "}
            {customer.deliveryPreference === "delivery" ? "Delivery" : "Pickup"}
          </Text>
          {activeOrders.length > 0 && (
            <View style={styles.dot}>
              <Text style={styles.dotText}>{activeOrders.length} active</Text>
            </View>
          )}
        </View>
      </View>
      <View style={styles.right}>
        {latestActiveOrder && (
          <StatusBadge status={latestActiveOrder.status} size="sm" />
        )}
        <Feather name="chevron-right" size={18} color={colors.mutedForeground} style={{ marginTop: 6 }} />
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  info: {
    flex: 1,
    gap: 3,
  },
  name: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  contact: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  pref: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  dot: {
    marginLeft: 8,
    backgroundColor: "#16213e22",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  dotText: {
    fontSize: 10,
    color: "#1a1a2e",
    fontFamily: "Inter_500Medium",
  },
  right: {
    alignItems: "flex-end",
    gap: 4,
  },
});
