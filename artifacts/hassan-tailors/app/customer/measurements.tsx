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
import { MEASUREMENT_FIELDS } from "@/types";
import { FormInput } from "@/components/FormInput";
import { KeyboardAwareScrollViewCompat } from "react-native-keyboard-controller";
import * as Haptics from "expo-haptics";

export default function MeasurementsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const router = useRouter();
  const customers = useStore((s) => s.customers);
  const updateMeasurements = useStore((s) => s.updateMeasurements);

  const customer = customers.find((c) => c.id === id);
  const [values, setValues] = useState<Record<string, string>>(
    customer?.measurements ?? {}
  );

  if (!customer) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text>Customer not found</Text>
      </View>
    );
  }

  const handleChange = (key: string, val: string) => {
    setValues((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateMeasurements(id!, values);
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: `${customer.name} — Measurements` }} />
      <KeyboardAwareScrollViewCompat
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
        bottomOffset={20}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.hint, { color: colors.mutedForeground }]}>
          Enter measurements in inches (")
        </Text>

        {MEASUREMENT_FIELDS.map((field) => (
          <FormInput
            key={field.key}
            label={field.en}
            subLabel={field.ur}
            placeholder='e.g. 40"'
            value={values[field.key] ?? ""}
            onChangeText={(v) => handleChange(field.key, v)}
            keyboardType="decimal-pad"
          />
        ))}

        <TouchableOpacity
          onPress={handleSave}
          style={[styles.saveBtn, { backgroundColor: colors.primary }]}
          activeOpacity={0.85}
        >
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
            Save Measurements
          </Text>
        </TouchableOpacity>
      </KeyboardAwareScrollViewCompat>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  hint: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 16,
    textAlign: "center",
  },
  saveBtn: {
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 8,
  },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
