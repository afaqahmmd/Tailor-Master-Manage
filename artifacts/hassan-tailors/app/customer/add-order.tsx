import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { Stack, useRouter, useLocalSearchParams } from "expo-router";
import { useColors } from "@/hooks/useColors";
import { useStore } from "@/store/useStore";
import { FormInput } from "@/components/FormInput";
import { KeyboardAwareScrollViewCompat } from "react-native-keyboard-controller";
import * as Haptics from "expo-haptics";
import { Order } from "@/types";

export default function AddOrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const router = useRouter();
  const customers = useStore((s) => s.customers);
  const addOrder = useStore((s) => s.addOrder);

  const customer = customers.find((c) => c.id === id);

  const today = new Date().toISOString().split("T")[0];
  const [orderDate, setOrderDate] = useState(today);
  const [deliveryDate, setDeliveryDate] = useState("");
  const [status, setStatus] = useState<Order["status"]>("pending");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!customer) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Customer not found</Text>
      </View>
    );
  }

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!orderDate.trim()) newErrors.orderDate = "Order date is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addOrder(id!, {
      orderDate,
      deliveryDate: deliveryDate || undefined,
      status,
      notes: notes.trim() || undefined,
    });
    router.back();
  };

  const statuses: { key: Order["status"]; label: string }[] = [
    { key: "pending", label: "Pending" },
    { key: "in-progress", label: "In Progress" },
    { key: "completed", label: "Completed" },
  ];

  return (
    <>
      <Stack.Screen options={{ title: `New Order — ${customer.name}` }} />
      <KeyboardAwareScrollViewCompat
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
        bottomOffset={20}
        keyboardShouldPersistTaps="handled"
      >
        <FormInput
          label="Order Date"
          placeholder="YYYY-MM-DD"
          value={orderDate}
          onChangeText={setOrderDate}
          error={errors.orderDate}
          keyboardType="numbers-and-punctuation"
        />
        <FormInput
          label="Delivery Date (optional)"
          placeholder="YYYY-MM-DD"
          value={deliveryDate}
          onChangeText={setDeliveryDate}
          keyboardType="numbers-and-punctuation"
        />

        <Text style={[styles.label, { color: colors.foreground }]}>Status</Text>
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
          label="Notes (optional)"
          placeholder="e.g. Sherwani for wedding, 3 pieces..."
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
            Create Order
          </Text>
        </TouchableOpacity>
      </KeyboardAwareScrollViewCompat>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  label: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginBottom: 8 },
  statusRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 16 },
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
    marginTop: 8,
  },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
