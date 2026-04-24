# Pazartaxi MVP (Walking Courier Service)

This repository contains a complete MVP with:

- **User app (React Native / Expo)**
- **Courier app (React Native / Expo)**
- **Node.js backend (Express + Socket.IO)**
- **Google Maps integration via `react-native-maps`**

---

## 1) Architecture Overview

### Mobile apps

- **`mobile-user-app`**:
  - Shopper requests a courier.
  - Sees request status updates.
  - Sees courier live position on map.
- **`mobile-courier-app`**:
  - Courier receives/accepts open request.
  - Sends live GPS location.
  - Updates request status.

### Backend

- **`backend`**:
  - Stores one active request in-memory (MVP simplification).
  - Handles real-time events over Socket.IO.
  - Broadcasts updates to both apps.

---

## 2) Step-by-step setup

## Prerequisites

- Node.js 20+
- npm 10+
- Expo CLI (optional globally)
- Android Studio/Xcode or Expo Go
- Google Maps API key (Maps SDK)

### Step A: Configure backend

```bash
cd backend
npm install
npm run dev
```

Backend runs at: `http://localhost:4000`

### Step B: Configure Google Maps key

In both apps (`mobile-user-app/app.json` and `mobile-courier-app/app.json`), replace:

- `YOUR_GOOGLE_MAPS_API_KEY`

### Step C: Configure backend URL

If using physical devices, set your machine LAN IP in:

- `mobile-user-app/src/config.js`
- `mobile-courier-app/src/config.js`

Example:

```js
export const SOCKET_URL = 'http://192.168.1.15:4000';
```

### Step D: Run user app

```bash
cd mobile-user-app
npm install
npm start
```

### Step E: Run courier app

```bash
cd mobile-courier-app
npm install
npm start
```

---

## 3) Live flow (MVP)

1. User taps **Request Courier**.
2. Backend creates active request (`REQUESTED`) and broadcasts it.
3. Courier app sees request and taps **Accept Request**.
4. Backend updates to `COURIER_ASSIGNED` and broadcasts.
5. Courier sends periodic GPS updates.
6. User app map shows courier marker moving in real time.
7. Courier can mark arrived (`COURIER_ARRIVED`) and complete the trip.

---

## 4) Backend events and logic

### Incoming socket events

- `user:create_request`
- `courier:accept_request`
- `courier:location_update`
- `request:update_status`
- `request:complete`
- `request:get_state`

### Outgoing socket events

- `request:created`
- `request:created_ack`
- `request:updated`
- `courier:location_updated`
- `request:completed`
- `request:error`

---

## 5) MVP notes and next improvements

Current MVP choices:

- In-memory state only (no DB)
- Single active request
- No auth

Recommended next steps:

- Add PostgreSQL + Prisma (users, couriers, requests, status history)
- Add authentication (JWT + role-based permissions)
- Add request queue + courier matching logic
- Replace simple polylines with Google Directions routing
- Add push notifications (FCM/APNs)
- Add trip fare and payout modules

