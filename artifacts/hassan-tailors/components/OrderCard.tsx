import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { Order } from "@/types";
import { StatusBadge } from "./StatusBadge";

interface Props {
  order: Order;
  onPress?: () => void;
  onDelete?: () => void;
}

export function OrderCard({ order, onPress, onDelete }: Props) {
  const colors = useColors();

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.75}
      style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.orderId, { color: colors.mutedForeground }]}>
            Order #{order.id.slice(-6).toUpperCase()}
          </Text>
          <Text style={[styles.date, { color: colors.foreground }]}>
            {new Date(order.orderDate).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </Text>
        </View>
        <StatusBadge status={order.status} />
      </View>
      {order.deliveryDate && (
        <View style={styles.row}>
          <Feather name="calendar" size={13} color={colors.mutedForeground} />
          <Text style={[styles.info, { color: colors.mutedForeground }]}>
            {" "}Delivery: {new Date(order.deliveryDate).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </Text>
        </View>
      )}
      {order.notes && (
        <View style={styles.row}>
          <Feather name="file-text" size={13} color={colors.mutedForeground} />
          <Text style={[styles.info, { color: colors.mutedForeground }]} numberOfLines={2}>
            {" "}{order.notes}
          </Text>
        </View>
      )}
      {onDelete && (
        <TouchableOpacity
          onPress={onDelete}
          style={styles.deleteBtn}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Feather name="trash-2" size={15} color={colors.destructive} />
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 6,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  orderId: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
    marginBottom: 2,
  },
  date: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  info: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    flex: 1,
  },
  deleteBtn: {
    position: "absolute",
    bottom: 14,
    right: 14,
  },
});
