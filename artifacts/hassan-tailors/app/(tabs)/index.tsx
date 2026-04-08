import React, { useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useStore } from "@/store/useStore";
import { StatCard } from "@/components/StatCard";
import { OrderCard } from "@/components/OrderCard";
import { useRouter } from "expo-router";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const customers = useStore((s) => s.customers);

  const stats = useMemo(() => {
    const allOrders = customers.flatMap((c) => c.orders);
    const pending = allOrders.filter((o) => o.status === "pending").length;
    const inProgress = allOrders.filter((o) => o.status === "in-progress").length;
    const completed = allOrders.filter((o) => o.status === "completed").length;

    return {
      total: customers.length,
      pending,
      inProgress,
      completed,
      active: pending + inProgress,
      allOrders,
    };
  }, [customers]);

  const recentOrders = useMemo(() => {
    return customers
      .flatMap((c) => c.orders.map((o) => ({ ...o, customerName: c.name })))
      .filter((o) => o.status !== "completed")
      .sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime())
      .slice(0, 5);
  }, [customers]);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;
  const bottomPadding = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPadding + 16, paddingBottom: bottomPadding + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            Welcome back
          </Text>
          <Text style={[styles.shopName, { color: colors.foreground }]}>
            Hassan Tailors
          </Text>
        </View>
        <View style={[styles.logoBadge, { backgroundColor: colors.primary }]}>
          <Text style={[styles.logoText, { color: colors.primaryForeground }]}>HT</Text>
        </View>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statsRow}>
          <StatCard
            label="Customers"
            value={stats.total}
            icon="users"
            accent
          />
          <StatCard
            label="Active Orders"
            value={stats.active}
            icon="clock"
          />
        </View>
        <View style={styles.statsRow}>
          <StatCard
            label="Pending"
            value={stats.pending}
            icon="alert-circle"
          />
          <StatCard
            label="In Progress"
            value={stats.inProgress}
            icon="loader"
          />
          <StatCard
            label="Completed"
            value={stats.completed}
            icon="check-circle"
          />
        </View>
      </View>

      {recentOrders.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Active Orders
          </Text>
          {recentOrders.map((order) => {
            const customer = customers.find((c) => c.id === order.customerId);
            return (
              <View key={order.id}>
                <Text style={[styles.orderCustomer, { color: colors.mutedForeground }]}>
                  {customer?.name}
                </Text>
                <OrderCard
                  order={order}
                  onPress={() =>
                    router.push({
                      pathname: "/customer/[id]",
                      params: { id: order.customerId },
                    })
                  }
                />
              </View>
            );
          })}
        </View>
      )}

      {recentOrders.length === 0 && (
        <View style={[styles.emptyOrders, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            No active orders right now
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  greeting: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  shopName: {
    fontSize: 22,
    fontFamily: "Inter_700Bold",
  },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  statsGrid: {
    gap: 10,
    marginBottom: 28,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  section: {
    gap: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    marginBottom: 10,
  },
  orderCustomer: {
    fontSize: 12,
    fontFamily: "Inter_500Medium",
    marginBottom: 2,
    marginLeft: 2,
  },
  emptyOrders: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    marginTop: 12,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
});
