import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
} from "react-native";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useStore } from "@/store/useStore";
import { StatusBadge } from "@/components/StatusBadge";
import { OrderCard } from "@/components/OrderCard";
import { MEASUREMENT_FIELDS } from "@/types";
import * as Haptics from "expo-haptics";

export default function CustomerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const customers = useStore((s) => s.customers);
  const deleteCustomer = useStore((s) => s.deleteCustomer);
  const deleteOrder = useStore((s) => s.deleteOrder);

  const customer = customers.find((c) => c.id === id);

  if (!customer) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.foreground }}>Customer not found</Text>
      </View>
    );
  }

  const activeOrders = customer.orders.filter(
    (o) => o.status === "pending" || o.status === "in-progress"
  );
  const completedOrders = customer.orders.filter((o) => o.status === "completed");
  const hasMeasurements = Object.keys(customer.measurements).length > 0;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  const handleDelete = () => {
    Alert.alert(
      "Delete Customer",
      `Are you sure you want to delete ${customer.name}? This will also delete all their orders.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
            deleteCustomer(id!);
            router.back();
          },
        },
      ]
    );
  };

  const handleDeleteOrder = (orderId: string) => {
    Alert.alert("Delete Order", "Are you sure you want to delete this order?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteOrder(id!, orderId),
      },
    ]);
  };

  return (
    <>
      <Stack.Screen
        options={{
          title: customer.name,
          headerRight: () => (
            <View style={styles.headerButtons}>
              <TouchableOpacity
                onPress={() =>
                  router.push({ pathname: "/customer/edit", params: { id: customer.id } })
                }
                style={styles.headerBtn}
              >
                <Feather name="edit-2" size={18} color={colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDelete} style={styles.headerBtn}>
                <Feather name="trash-2" size={18} color={colors.destructive} />
              </TouchableOpacity>
            </View>
          ),
        }}
      />
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={[styles.content, { paddingBottom: bottomPadding + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={[styles.bigAvatar, { backgroundColor: colors.primary }]}>
            <Text style={[styles.bigAvatarText, { color: colors.primaryForeground }]}>
              {customer.name
                .split(" ")
                .map((w) => w[0])
                .join("")
                .toUpperCase()
                .slice(0, 2)}
            </Text>
          </View>
          <Text style={[styles.customerName, { color: colors.foreground }]}>
            {customer.name}
          </Text>
          <View style={styles.infoRow}>
            <Feather name="phone" size={14} color={colors.mutedForeground} />
            <Text style={[styles.infoText, { color: colors.foreground }]}>
              {customer.contact}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Feather name="map-pin" size={14} color={colors.mutedForeground} />
            <Text style={[styles.infoText, { color: colors.foreground }]}>
              {customer.address}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Feather
              name={customer.deliveryPreference === "delivery" ? "truck" : "package"}
              size={14}
              color={colors.mutedForeground}
            />
            <Text style={[styles.infoText, { color: colors.foreground }]}>
              {customer.deliveryPreference === "delivery" ? "Home Delivery" : "Pickup from Shop"}
            </Text>
          </View>
          <Text style={[styles.since, { color: colors.mutedForeground }]}>
            Customer since{" "}
            {new Date(customer.createdAt).toLocaleDateString("en-GB", {
              month: "long",
              year: "numeric",
            })}
          </Text>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Measurements
          </Text>
          <TouchableOpacity
            onPress={() =>
              router.push({ pathname: "/customer/measurements", params: { id: customer.id } })
            }
            style={[styles.editBtn, { borderColor: colors.border }]}
          >
            <Feather name={hasMeasurements ? "edit-2" : "plus"} size={14} color={colors.primary} />
            <Text style={[styles.editBtnText, { color: colors.primary }]}>
              {hasMeasurements ? "Edit" : "Add"}
            </Text>
          </TouchableOpacity>
        </View>

        {hasMeasurements ? (
          <View style={[styles.measurementsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {MEASUREMENT_FIELDS.filter((f) => customer.measurements[f.key]).map((field, idx) => (
              <View
                key={field.key}
                style={[
                  styles.measureRow,
                  idx > 0 && { borderTopWidth: 1, borderTopColor: colors.border },
                ]}
              >
                <View>
                  <Text style={[styles.measureEn, { color: colors.foreground }]}>
                    {field.en}
                  </Text>
                  <Text style={[styles.measureUr, { color: colors.mutedForeground }]}>
                    {field.ur}
                  </Text>
                </View>
                <Text style={[styles.measureValue, { color: colors.primary }]}>
                  {customer.measurements[field.key]}"
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <TouchableOpacity
            onPress={() =>
              router.push({ pathname: "/customer/measurements", params: { id: customer.id } })
            }
            style={[styles.emptyMeasure, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Feather name="ruler" size={24} color={colors.mutedForeground} />
            <Text style={[styles.emptyMeasureText, { color: colors.mutedForeground }]}>
              No measurements recorded
            </Text>
            <Text style={[styles.emptyMeasureAction, { color: colors.primary }]}>
              Tap to add measurements
            </Text>
          </TouchableOpacity>
        )}

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Active Orders ({activeOrders.length})
          </Text>
          <TouchableOpacity
            onPress={() =>
              router.push({ pathname: "/customer/add-order", params: { id: customer.id } })
            }
            style={[styles.editBtn, { borderColor: colors.border }]}
          >
            <Feather name="plus" size={14} color={colors.primary} />
            <Text style={[styles.editBtnText, { color: colors.primary }]}>New Order</Text>
          </TouchableOpacity>
        </View>

        {activeOrders.length > 0 ? (
          activeOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onPress={() =>
                router.push({
                  pathname: "/order/[orderId]",
                  params: { orderId: order.id, customerId: customer.id },
                })
              }
              onDelete={() => handleDeleteOrder(order.id)}
            />
          ))
        ) : (
          <View style={[styles.emptyMeasure, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="clipboard" size={24} color={colors.mutedForeground} />
            <Text style={[styles.emptyMeasureText, { color: colors.mutedForeground }]}>
              No active orders
            </Text>
          </View>
        )}

        {completedOrders.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.foreground, marginBottom: 10 }]}>
              Completed Orders ({completedOrders.length})
            </Text>
            {completedOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                onPress={() =>
                  router.push({
                    pathname: "/order/[orderId]",
                    params: { orderId: order.id, customerId: customer.id },
                  })
                }
                onDelete={() => handleDeleteOrder(order.id)}
              />
            ))}
          </>
        )}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, gap: 0 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  headerButtons: { flexDirection: "row", gap: 8 },
  headerBtn: { padding: 4 },
  infoCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
    gap: 8,
  },
  bigAvatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  bigAvatarText: { fontSize: 26, fontFamily: "Inter_700Bold" },
  customerName: { fontSize: 20, fontFamily: "Inter_700Bold" },
  infoRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  infoText: { fontSize: 14, fontFamily: "Inter_400Regular", flex: 1, textAlign: "center" },
  since: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 4 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 17, fontFamily: "Inter_700Bold" },
  editBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  editBtnText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  measurementsCard: {
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 20,
    overflow: "hidden",
  },
  measureRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  measureEn: { fontSize: 14, fontFamily: "Inter_500Medium" },
  measureUr: { fontSize: 12, fontFamily: "Inter_400Regular" },
  measureValue: { fontSize: 16, fontFamily: "Inter_700Bold" },
  emptyMeasure: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    gap: 6,
    marginBottom: 20,
  },
  emptyMeasureText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  emptyMeasureAction: { fontSize: 13, fontFamily: "Inter_500Medium" },
});
