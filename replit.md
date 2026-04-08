# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.

## Artifacts

### Hassan Tailors App (`artifacts/hassan-tailors`)
- **Type**: Expo (React Native) mobile app
- **State**: Zustand with AsyncStorage persistence
- **No backend required**: fully offline-first
- **Key packages**: zustand, @react-native-async-storage/async-storage, expo-router, @expo/vector-icons

#### Screens
- Dashboard (`app/(tabs)/index.tsx`) — stats: total customers, active/pending/completed orders; shows active orders list
- Customers (`app/(tabs)/customers.tsx`) — searchable customer list with add button
- Orders (`app/(tabs)/orders.tsx`) — all orders with status filter chips
- Customer Detail (`app/customer/[id].tsx`) — info, measurements, active/completed orders
- Add Customer (`app/customer/add.tsx`) — form with validation
- Edit Customer (`app/customer/edit.tsx`) — pre-filled edit form
- Measurements (`app/customer/measurements.tsx`) — all 14 measurement fields (EN + Urdu labels)
- Add Order (`app/customer/add-order.tsx`) — create new order for a customer
- Order Detail (`app/order/[orderId].tsx`) — view/update/delete an order

#### Data Models
- `types/index.ts` — Customer, Order interfaces + MEASUREMENT_FIELDS constant
- `store/useStore.ts` — Zustand store with AsyncStorage persistence + 3 dummy customers

#### Components
- `StatusBadge` — colored badge for order status
- `CustomerCard` — card with avatar, contact, delivery pref, active order badge
- `OrderCard` — card with order date, delivery date, notes, status badge
- `StatCard` — dashboard metric card
- `FormInput` — labeled input with error display
