import { useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { BookingAttachment } from "./booking-media";

export type Order = {
  id: string;
  providerId: string;
  categoryId: string;
  status: "pending" | "accepted" | "on_the_way" | "in_progress" | "completed" | "cancelled";
  scheduledAt: string;
  address: string;
  lat?: number;
  lng?: number;
  notes?: string;
  payment: "cash" | "easypaisa" | "jazzcash" | "card";
  total: number;
  createdAt: string;
  emergency?: boolean;
  issueDescription?: string;
  attachments?: BookingAttachment[];
  rating?: number;
  review?: string;
  // worker-side fields
  workerId?: string;
  customerName?: string;
  customerPhone?: string;
};

export type Address = {
  id: string;
  label: string; // Home, Office...
  line: string;
  city: string;
  lat?: number;
  lng?: number;
};

export type PaymentMethod = {
  id: string;
  type: "card" | "easypaisa" | "jazzcash" | "cash";
  label: string;
  last4?: string;
};

export type Notification = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
};

export type User = {
  phone: string;
  name?: string;
  email?: string;
  city?: string;
  language: "en" | "ur";
  avatar?: string;
  addresses: Address[];
  favorites: string[]; // provider ids
  paymentMethods: PaymentMethod[];
  location?: { lat: number; lng: number };
};

export type WorkerDoc = string; // base64 data URL

export type Worker = {
  id: string;
  phone: string;
  name: string;
  email?: string;
  cnic: string;
  categoryId: string;
  city: string;
  area: string;
  experience: number;
  bio?: string;
  skills?: string;
  avatar?: WorkerDoc;
  cnicFront?: WorkerDoc;
  cnicBack?: WorkerDoc;
  portfolio: WorkerDoc[];
  availability?: string; // e.g. "9 AM – 9 PM"
  hourlyRate: number;
  emergencyContact?: string;
  payout?: { method: "easypaisa" | "jazzcash" | "bank"; account: string; bankName?: string };
  status: "pending" | "approved" | "rejected";
  available: boolean; // online/offline
  walletBalance: number;
  rating: number;
  ratingCount: number;
  createdAt: string;
};

export type WithdrawalRequest = {
  id: string;
  workerId: string;
  amount: number;
  status: "pending" | "paid" | "rejected";
  createdAt: string;
};

export type Complaint = {
  id: string;
  orderId?: string;
  fromUserPhone?: string;
  subject: string;
  body: string;
  status: "open" | "resolved";
  createdAt: string;
};

type State = {
  user: User | null;
  worker: Worker | null;
  workers: Worker[];
  orders: Order[];
  notifications: Notification[];
  withdrawals: WithdrawalRequest[];
  complaints: Complaint[];
  isAdmin: boolean;
  theme: "light" | "dark";
};

const KEY = "kaamconnect:state:v2";
const initial: State = {
  user: null, worker: null, workers: [], orders: [],
  notifications: [], withdrawals: [], complaints: [],
  isAdmin: false, theme: "light",
};

const read = (): State => {
  if (typeof window === "undefined") return initial;
  try { const raw = localStorage.getItem(KEY); return raw ? { ...initial, ...JSON.parse(raw) } : initial; }
  catch { return initial; }
};

let state: State = read();
const listeners = new Set<() => void>();

const persist = () => {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  listeners.forEach((l) => l());
};

export const store = {
  get: () => state,
  set: (patch: Partial<State> | ((s: State) => Partial<State>)) => {
    const p = typeof patch === "function" ? patch(state) : patch;
    state = { ...state, ...p };
    persist();
  },
  subscribe: (l: () => void) => { listeners.add(l); return () => listeners.delete(l); },
};

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(
    (l) => store.subscribe(l),
    () => selector(store.get()),
    () => selector(initial),
  );
}

const uid = (prefix = "ID") => `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

const ensureUser = (patch: Partial<User>): User => ({
  phone: patch.phone ?? "",
  name: patch.name,
  email: patch.email,
  city: patch.city ?? "Lahore",
  language: patch.language ?? "en",
  avatar: patch.avatar,
  addresses: patch.addresses ?? [],
  favorites: patch.favorites ?? [],
  paymentMethods: patch.paymentMethods ?? [
    { id: "pm-cash", type: "cash", label: "Cash on completion" },
  ],
  location: patch.location,
});

export const actions = {
  // ---- USER AUTH ----
  login: (phone: string, name?: string) =>
    store.set((s) => ({ user: ensureUser({ ...(s.user ?? {}), phone, name: name ?? s.user?.name }) })),
  signup: (data: { phone: string; name: string; email?: string; city?: string }) =>
    store.set({ user: ensureUser(data) }),
  logout: () => store.set({ user: null }),
  updateUser: (patch: Partial<User>) =>
    store.set((s) => ({ user: s.user ? { ...s.user, ...patch } : s.user })),

  // ---- ADDRESSES ----
  addAddress: (a: Omit<Address, "id">) =>
    store.set((s) => ({ user: s.user ? { ...s.user, addresses: [...s.user.addresses, { ...a, id: uid("ADR") }] } : s.user })),
  removeAddress: (id: string) =>
    store.set((s) => ({ user: s.user ? { ...s.user, addresses: s.user.addresses.filter((a) => a.id !== id) } : s.user })),

  // ---- FAVORITES ----
  toggleFavorite: (providerId: string) =>
    store.set((s) => {
      if (!s.user) return {};
      const has = s.user.favorites.includes(providerId);
      return { user: { ...s.user, favorites: has ? s.user.favorites.filter((x) => x !== providerId) : [...s.user.favorites, providerId] } };
    }),

  // ---- PAYMENT METHODS ----
  addPaymentMethod: (pm: Omit<PaymentMethod, "id">) =>
    store.set((s) => ({ user: s.user ? { ...s.user, paymentMethods: [...s.user.paymentMethods, { ...pm, id: uid("PM") }] } : s.user })),
  removePaymentMethod: (id: string) =>
    store.set((s) => ({ user: s.user ? { ...s.user, paymentMethods: s.user.paymentMethods.filter((p) => p.id !== id) } : s.user })),

  // ---- WORKER AUTH ----
  workerSignup: (data: Omit<Worker, "id" | "status" | "available" | "createdAt" | "walletBalance" | "rating" | "ratingCount" | "portfolio"> & { portfolio?: string[] }): Worker => {
    const existing = state.workers.find((w) => w.phone === data.phone);
    if (existing) { store.set({ worker: existing }); return existing; }
    const w: Worker = {
      ...data,
      portfolio: data.portfolio ?? [],
      id: uid("W"),
      status: "pending",
      available: false,
      walletBalance: 0,
      rating: 0,
      ratingCount: 0,
      createdAt: new Date().toISOString(),
    };
    store.set((s) => ({ workers: [w, ...s.workers], worker: w }));
    // Persist to Lovable Cloud (fire-and-forget; local copy remains source of truth for the prototype)
    supabase.from("workers").insert({
      phone: w.phone, name: w.name, email: w.email ?? null, cnic: w.cnic,
      category_id: w.categoryId, city: w.city, area: w.area,
      experience: w.experience, bio: w.bio ?? null, skills: w.skills ?? null,
      hourly_rate: w.hourlyRate, availability: w.availability ?? null,
      emergency_contact: w.emergencyContact ?? null,
      avatar: w.avatar ?? null, cnic_front: w.cnicFront ?? null, cnic_back: w.cnicBack ?? null,
      portfolio: w.portfolio, payout: w.payout ?? null, status: w.status,
    }).then(({ error }) => { if (error) console.warn("[workers insert]", error.message); });
    return w;
  },
  workerLogin: (phone: string): Worker | null => {
    const w = state.workers.find((x) => x.phone === phone);
    if (w) store.set({ worker: w });
    return w ?? null;
  },
  workerLogout: () => store.set({ worker: null }),
  updateWorker: (patch: Partial<Worker>) => store.set((s) => ({
    worker: s.worker ? { ...s.worker, ...patch } : s.worker,
    workers: s.worker ? s.workers.map((w) => w.id === s.worker!.id ? { ...w, ...patch } : w) : s.workers,
  })),

  // ---- ORDERS ----
  createOrder: (o: Omit<Order, "id" | "createdAt" | "status"> & { status?: Order["status"] }): Order => {
    const order: Order = {
      ...o,
      id: uid("KC"),
      createdAt: new Date().toISOString(),
      status: o.status ?? "pending",
      customerName: state.user?.name,
      customerPhone: state.user?.phone,
    };
    store.set((s) => ({
      orders: [order, ...s.orders],
      notifications: [
        { id: uid("N"), title: "Booking received", body: `Order ${order.id} created`, createdAt: new Date().toISOString(), read: false },
        ...(order.workerId ? [{ id: uid("N"), title: "New job request", body: `${order.address} · Rs ${Math.round(order.total * 0.85).toLocaleString()} payout`, createdAt: new Date().toISOString(), read: false }] : []),
        ...s.notifications,
      ],
    }));
    // Only auto-simulate progress for legacy seeded providers (no real worker on the platform).
    if (!order.workerId) {
      setTimeout(() => actions.updateOrder(order.id, { status: "accepted" }), 1500);
      setTimeout(() => actions.updateOrder(order.id, { status: "on_the_way" }), 5000);
    }
    return order;
  },
  updateOrder: (id: string, patch: Partial<Order>) =>
    store.set((s) => {
      const next = s.orders.map((o) => (o.id === id ? { ...o, ...patch } : o));
      const updated = next.find((o) => o.id === id);
      // Credit worker wallet on completion
      let workers = s.workers;
      if (patch.status === "completed" && updated?.workerId) {
        workers = workers.map((w) => w.id === updated.workerId
          ? { ...w, walletBalance: w.walletBalance + Math.round(updated.total * 0.85), ratingCount: w.ratingCount + (patch.rating ? 1 : 0), rating: patch.rating ? +(((w.rating * w.ratingCount) + patch.rating) / (w.ratingCount + 1)).toFixed(2) : w.rating }
          : w);
      }
      return { orders: next, workers };
    }),
  workerAcceptOrder: (orderId: string, workerId: string) => actions.updateOrder(orderId, { workerId, status: "accepted" }),
  workerRejectOrder: (orderId: string) => actions.updateOrder(orderId, { status: "cancelled" }),

  // ---- WITHDRAWALS ----
  requestWithdrawal: (amount: number) => store.set((s) => {
    if (!s.worker || s.worker.walletBalance < amount) return {};
    const w: WithdrawalRequest = { id: uid("WD"), workerId: s.worker.id, amount, status: "pending", createdAt: new Date().toISOString() };
    return {
      withdrawals: [w, ...s.withdrawals],
      worker: { ...s.worker, walletBalance: s.worker.walletBalance - amount },
      workers: s.workers.map((x) => x.id === s.worker!.id ? { ...x, walletBalance: x.walletBalance - amount } : x),
    };
  }),

  // ---- NOTIFICATIONS ----
  markNotificationsRead: () => store.set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),

  // ---- COMPLAINTS ----
  addComplaint: (c: Omit<Complaint, "id" | "createdAt" | "status">) =>
    store.set((s) => ({ complaints: [{ ...c, id: uid("C"), createdAt: new Date().toISOString(), status: "open" }, ...s.complaints] })),
  resolveComplaint: (id: string) =>
    store.set((s) => ({ complaints: s.complaints.map((c) => c.id === id ? { ...c, status: "resolved" } : c) })),

  // ---- ADMIN ----
  adminLogin: (pin: string) => {
    if (pin === "1234") { store.set({ isAdmin: true }); return true; }
    return false;
  },
  adminLogout: () => store.set({ isAdmin: false }),
  approveWorker: (id: string) => store.set((s) => ({
    workers: s.workers.map((w) => w.id === id ? { ...w, status: "approved", available: true } : w),
    worker: s.worker?.id === id ? { ...s.worker, status: "approved", available: true } : s.worker,
  })),
  rejectWorker: (id: string) => store.set((s) => ({
    workers: s.workers.map((w) => w.id === id ? { ...w, status: "rejected" } : w),
    worker: s.worker?.id === id ? { ...s.worker, status: "rejected" } : s.worker,
  })),
  blockWorker: (id: string) => store.set((s) => ({
    workers: s.workers.filter((w) => w.id !== id),
    worker: s.worker?.id === id ? null : s.worker,
  })),
  payoutWithdrawal: (id: string) => store.set((s) => ({
    withdrawals: s.withdrawals.map((w) => w.id === id ? { ...w, status: "paid" } : w),
  })),

  // ---- THEME ----
  toggleTheme: () => {
    const next = state.theme === "light" ? "dark" : "light";
    store.set({ theme: next });
    document.documentElement.classList.toggle("dark", next === "dark");
  },
  initTheme: () => {
    document.documentElement.classList.toggle("dark", state.theme === "dark");
  },
};

// ---- Earnings helpers ----
export function workerEarnings(orders: Order[], workerId: string) {
  const completed = orders.filter((o) => o.workerId === workerId && o.status === "completed");
  const earn = (o: Order) => Math.round(o.total * 0.85);
  const now = Date.now();
  const WEEK = 7 * 86400000;
  const MONTH = 30 * 86400000;
  const weekly = completed.filter((o) => now - new Date(o.createdAt).getTime() < WEEK).reduce((a, o) => a + earn(o), 0);
  const monthly = completed.filter((o) => now - new Date(o.createdAt).getTime() < MONTH).reduce((a, o) => a + earn(o), 0);
  const total = completed.reduce((a, o) => a + earn(o), 0);
  return { total, weekly, monthly, completedCount: completed.length };
}

// ---- Worker-as-provider helpers ----
import type { Provider } from "./data";
export function workerAsProvider(w: Worker): Provider {
  return {
    id: w.id,
    name: w.name,
    categoryId: w.categoryId,
    rating: w.rating || 4.8,
    reviews: w.ratingCount,
    jobs: w.ratingCount,
    experience: w.experience,
    priceFrom: w.hourlyRate || 700,
    city: w.city,
    area: `${w.area}, ${w.city}`,
    etaMin: 25,
    verified: w.status === "approved",
    bio: w.bio || `${w.name} — verified ${w.categoryId} on KaamConnect.`,
  };
}
export function approvedWorkersByCategory(workers: Worker[], categoryId: string): Provider[] {
  return workers.filter((w) => w.status === "approved" && w.categoryId === categoryId).map(workerAsProvider);
}
export function findWorkerProvider(workers: Worker[], id: string): Provider | undefined {
  const w = workers.find((x) => x.id === id);
  return w ? workerAsProvider(w) : undefined;
}
