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

export default function EditCustomerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const router = useRouter();
  const customers = useStore((s) => s.customers);
  const updateCustomer = useStore((s) => s.updateCustomer);

  const customer = customers.find((c) => c.id === id);

  const [name, setName] = useState(customer?.name ?? "");
  const [contact, setContact] = useState(customer?.contact ?? "");
  const [address, setAddress] = useState(customer?.address ?? "");
  const [deliveryPreference, setDeliveryPreference] = useState<"pickup" | "delivery">(
    customer?.deliveryPreference ?? "pickup"
  );
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!customer) {
    return (
      <View style={[{ flex: 1, alignItems: "center", justifyContent: "center" }]}>
        <Text>Customer not found</Text>
      </View>
    );
  }

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = "Name is required";
    if (!contact.trim()) newErrors.contact = "Contact is required";
    if (!address.trim()) newErrors.address = "Address is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateCustomer(id!, {
      name: name.trim(),
      contact: contact.trim(),
      address: address.trim(),
      deliveryPreference,
    });
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ title: "Edit Customer" }} />
      <KeyboardAwareScrollViewCompat
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.content}
        bottomOffset={20}
        keyboardShouldPersistTaps="handled"
      >
        <FormInput
          label="Full Name"
          placeholder="e.g. Muhammad Ahmed"
          value={name}
          onChangeText={setName}
          error={errors.name}
          autoCapitalize="words"
        />
        <FormInput
          label="Contact Number"
          placeholder="+92 300 1234567"
          value={contact}
          onChangeText={setContact}
          error={errors.contact}
          keyboardType="phone-pad"
        />
        <FormInput
          label="Address"
          placeholder="House #, Street, Area, City"
          value={address}
          onChangeText={setAddress}
          error={errors.address}
          multiline
          numberOfLines={3}
          style={{ minHeight: 80, textAlignVertical: "top" }}
        />

        <Text style={[styles.label, { color: colors.foreground }]}>Delivery Preference</Text>
        <View style={styles.toggleRow}>
          {(["pickup", "delivery"] as const).map((pref) => (
            <TouchableOpacity
              key={pref}
              onPress={() => setDeliveryPreference(pref)}
              style={[
                styles.toggleBtn,
                {
                  backgroundColor:
                    deliveryPreference === pref ? colors.primary : colors.card,
                  borderColor:
                    deliveryPreference === pref ? colors.primary : colors.border,
                },
              ]}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.toggleText,
                  {
                    color:
                      deliveryPreference === pref
                        ? colors.primaryForeground
                        : colors.foreground,
                  },
                ]}
              >
                {pref === "pickup" ? "Pickup from Shop" : "Home Delivery"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          onPress={handleSave}
          style={[styles.saveBtn, { backgroundColor: colors.primary }]}
          activeOpacity={0.85}
        >
          <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
            Save Changes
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
  toggleRow: { flexDirection: "row", gap: 10, marginBottom: 24 },
  toggleBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  toggleText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  saveBtn: {
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 8,
  },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
