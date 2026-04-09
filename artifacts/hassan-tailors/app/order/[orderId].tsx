import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Stack, useRouter, useLocalSearchParams } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { useStore } from "@/store/useStore";
import { FormInput } from "@/components/FormInput";
import { StatusBadge } from "@/components/StatusBadge";
import { KeyboardAwareScrollViewCompat } from "react-native-keyboard-controller";
import * as Haptics from "expo-haptics";
import { Order } from "@/types";

export default function OrderDetailScreen() {
  const { orderId, customerId } = useLocalSearchParams<{
    orderId: string;
    customerId: string;
  }>();
  const colors = useColors();
  const router = useRouter();
  const customers = useStore((s) => s.customers);
  const updateOrder = useStore((s) => s.updateOrder);
  const deleteOrder = useStore((s) => s.deleteOrder);

  const customer = customers.find((c) => c.id === customerId);
  const order = customer?.orders.find((o) => o.id === orderId);

  const [deliveryDate, setDeliveryDate] = useState(order?.deliveryDate ?? "");
  const [notes, setNotes] = useState(order?.notes ?? "");
  const [status, setStatus] = useState<Order["status"]>(order?.status ?? "pending");
  const [editing, setEditing] = useState(false);

  if (!order || !customer) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Order not found</Text>
      </View>
    );
  }

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateOrder(customerId!, orderId!, {
      status,
      deliveryDate: deliveryDate || undefined,
      notes: notes.trim() || undefined,
    });
    setEditing(false);
  };

  const handleDelete = () => {
    Alert.alert("Delete Order", "Are you sure you want to delete this order?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteOrder(customerId!, orderId!);
          router.back();
        },
      },
    ]);
  };

  const statuses: { key: Order["status"]; label: string }[] = [
    { key: "pending", label: "Pending" },
    { key: "in-progress", label: "In Progress" },
    { key: "completed", label: "Completed" },
  ];

  return (
    <>
      <Stack.Screen
        options={{
          title: `Order #${orderId.slice(-6).toUpperCase()}`,
          headerRight: () => (
            <View style={{ flexDirection: "row", gap: 12 }}>
              {!editing ? (
                <>
                  <TouchableOpacity onPress={() => setEditing(true)}>
                    <Feather name="edit-2" size={18} color={colors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleDelete}>
                    <Feather name="trash-2" size={18} color={colors.destructive} />
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity onPress={() => setEditing(false)}>
                  <Feather name="x" size={18} color={colors.mutedForeground} />
                </TouchableOpacity>
              )}
            </View>
          ),
        }}
      />
      <KeyboardAwareScrollViewCompat
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
        bottomOffset={20}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.row}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Customer</Text>
            <Text style={[styles.fieldValue, { color: colors.foreground }]}>{customer.name}</Text>
          </View>
          <View style={[styles.row, { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Order Date</Text>
            <Text style={[styles.fieldValue, { color: colors.foreground }]}>
              {new Date(order.orderDate).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </Text>
          </View>
          <View style={[styles.row, { borderTopWidth: 1, borderTopColor: colors.border }]}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Current Status</Text>
            <StatusBadge status={status} />
          </View>
        </View>

        {editing ? (
          <>
            <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Update Status</Text>
            <View style={styles.statusRow}>
              {statuses.map((s) => (
                <TouchableOpacity
                  key={s.key}
                  onPress={() => setStatus(s.key)}
                  style={[
                    styles.statusBtn,
                    {
                      backgroundColor: status === s.key ? colors.primary : colors.card,
                      borderColor: status === s.key ? colors.primary : colors.border,
                    },
                  ]}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: status === s.key ? colors.primaryForeground : colors.foreground },
                    ]}
                  >
                    {s.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <FormInput
              label="Delivery Date"
              placeholder="YYYY-MM-DD"
              value={deliveryDate}
              onChangeText={setDeliveryDate}
              keyboardType="numbers-and-punctuation"
            />
            <FormInput
              label="Notes"
              placeholder="Add order notes..."
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={4}
              style={{ minHeight: 100, textAlignVertical: "top" }}
            />

            <TouchableOpacity
              onPress={handleSave}
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
              activeOpacity={0.85}
            >
              <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
                Save Changes
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border, marginTop: 0 }]}>
            {order.deliveryDate && (
              <View style={styles.row}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Delivery Date</Text>
                <Text style={[styles.fieldValue, { color: colors.foreground }]}>
                  {new Date(order.deliveryDate).toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </Text>
              </View>
            )}
            {order.notes && (
              <View style={[styles.row, order.deliveryDate ? { borderTopWidth: 1, borderTopColor: colors.border } : {}]}>
                <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Notes</Text>
                <Text style={[styles.fieldValue, { color: colors.foreground, flex: 1 }]}>
                  {order.notes}
                </Text>
              </View>
            )}
            {!order.deliveryDate && !order.notes && (
              <Text style={[styles.noExtra, { color: colors.mutedForeground }]}>
                No additional details
              </Text>
            )}
          </View>
        )}

        {!editing && (
          <TouchableOpacity
            onPress={() => setEditing(true)}
            style={[styles.quickStatusBtn, { borderColor: colors.border, backgroundColor: colors.card }]}
            activeOpacity={0.8}
          >
            <Feather name="refresh-cw" size={16} color={colors.primary} />
            <Text style={[styles.quickStatusText, { color: colors.primary }]}>
              Update Status
            </Text>
          </TouchableOpacity>
        )}
      </KeyboardAwareScrollViewCompat>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 16, paddingBottom: 40 },
  infoCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    marginBottom: 4,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
    gap: 8,
  },
  fieldLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  fieldValue: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "right" },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_700Bold" },
  statusRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  statusBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  statusText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  saveBtn: {
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  quickStatusBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
  },
  quickStatusText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  noExtra: { fontSize: 14, fontFamily: "Inter_400Regular", padding: 16, textAlign: "center" },
});
