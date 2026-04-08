import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Customer, Order } from "@/types";

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

interface StoreState {
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, "id" | "createdAt" | "measurements" | "orders">) => Customer;
  updateCustomer: (id: string, updates: Partial<Omit<Customer, "id" | "createdAt">>) => void;
  deleteCustomer: (id: string) => void;
  updateMeasurements: (customerId: string, measurements: Record<string, string>) => void;
  addOrder: (customerId: string, order: Omit<Order, "id" | "customerId">) => Order;
  updateOrder: (customerId: string, orderId: string, updates: Partial<Omit<Order, "id" | "customerId">>) => void;
  deleteOrder: (customerId: string, orderId: string) => void;
}

const DUMMY_CUSTOMERS: Customer[] = [
  {
    id: "c001",
    name: "Ahmed Khan",
    contact: "+92 300 1234567",
    address: "House 12, Block B, Gulshan-e-Iqbal, Karachi",
    deliveryPreference: "pickup",
    measurements: {
      chest: "40",
      waist: "34",
      hip: "38",
      shoulder: "17",
      neck: "15",
      sleeve_length: "24",
      kameez_length: "42",
      shalwar_length: "40",
    },
    orders: [
      {
        id: "o001",
        customerId: "c001",
        orderDate: "2026-03-20",
        deliveryDate: "2026-04-10",
        status: "in-progress",
        notes: "Sherwani for wedding",
      },
      {
        id: "o002",
        customerId: "c001",
        orderDate: "2026-01-15",
        status: "completed",
        notes: "Shalwar Kameez x2",
      },
    ],
    createdAt: "2025-11-01T10:00:00Z",
  },
  {
    id: "c002",
    name: "Muhammad Bilal",
    contact: "+92 333 9876543",
    address: "Flat 3, Tower C, DHA Phase 5, Lahore",
    deliveryPreference: "delivery",
    measurements: {
      chest: "42",
      waist: "36",
      hip: "40",
      shoulder: "18",
      neck: "16",
      sleeve_length: "25",
      kameez_length: "44",
      shalwar_length: "42",
      thigh: "22",
      ghera: "10",
    },
    orders: [
      {
        id: "o003",
        customerId: "c002",
        orderDate: "2026-04-01",
        deliveryDate: "2026-04-20",
        status: "pending",
        notes: "Formal suit for office",
      },
    ],
    createdAt: "2026-01-10T12:00:00Z",
  },
  {
    id: "c003",
    name: "Usman Tariq",
    contact: "+92 321 5554433",
    address: "Street 7, F-7/2, Islamabad",
    deliveryPreference: "pickup",
    measurements: {
      chest: "38",
      waist: "32",
      hip: "36",
      shoulder: "16.5",
      neck: "14.5",
      sleeve_length: "23",
      kameez_length: "41",
      shalwar_length: "39",
    },
    orders: [
      {
        id: "o004",
        customerId: "c003",
        orderDate: "2026-03-05",
        status: "completed",
        notes: "Eid dress",
      },
      {
        id: "o005",
        customerId: "c003",
        orderDate: "2026-04-05",
        deliveryDate: "2026-04-25",
        status: "pending",
        notes: "Casual kurta x3",
      },
    ],
    createdAt: "2025-12-15T09:30:00Z",
  },
];

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      customers: DUMMY_CUSTOMERS,

      addCustomer: (customerData) => {
        const newCustomer: Customer = {
          ...customerData,
          id: generateId(),
          measurements: {},
          orders: [],
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ customers: [...state.customers, newCustomer] }));
        return newCustomer;
      },

      updateCustomer: (id, updates) => {
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === id ? { ...c, ...updates } : c
          ),
        }));
      },

      deleteCustomer: (id) => {
        set((state) => ({
          customers: state.customers.filter((c) => c.id !== id),
        }));
      },

      updateMeasurements: (customerId, measurements) => {
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === customerId
              ? { ...c, measurements: { ...c.measurements, ...measurements } }
              : c
          ),
        }));
      },

      addOrder: (customerId, orderData) => {
        const newOrder: Order = {
          ...orderData,
          id: generateId(),
          customerId,
        };
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === customerId
              ? { ...c, orders: [...c.orders, newOrder] }
              : c
          ),
        }));
        return newOrder;
      },

      updateOrder: (customerId, orderId, updates) => {
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === customerId
              ? {
                  ...c,
                  orders: c.orders.map((o) =>
                    o.id === orderId ? { ...o, ...updates } : o
                  ),
                }
              : c
          ),
        }));
      },

      deleteOrder: (customerId, orderId) => {
        set((state) => ({
          customers: state.customers.map((c) =>
            c.id === customerId
              ? { ...c, orders: c.orders.filter((o) => o.id !== orderId) }
              : c
          ),
        }));
      },
    }),
    {
      name: "hassan-tailors-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
