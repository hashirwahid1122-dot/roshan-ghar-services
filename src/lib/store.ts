import { useSyncExternalStore } from "react";

export type Order = {
  id: string;
  providerId: string;
  categoryId: string;
  status: "pending" | "accepted" | "on_the_way" | "in_progress" | "completed" | "cancelled";
  scheduledAt: string;
  address: string;
  notes?: string;
  payment: "cash" | "easypaisa" | "jazzcash" | "card";
  total: number;
  createdAt: string;
  emergency?: boolean;
  rating?: number;
  review?: string;
};

export type User = {
  phone: string;
  name?: string;
  city?: string;
  language: "en" | "ur";
};

export type Worker = {
  id: string;
  phone: string;
  name: string;
  cnic: string;
  categoryId: string;
  city: string;
  area: string;
  experience: number;
  bio?: string;
  verified: boolean;
  available: boolean;
  createdAt: string;
};

type State = {
  user: User | null;
  worker: Worker | null;
  workers: Worker[];
  orders: Order[];
  theme: "light" | "dark";
};

const KEY = "kaamconnect:state:v1";
const initial: State = { user: null, worker: null, workers: [], orders: [], theme: "light" };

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

export const actions = {
  login: (phone: string, name?: string) => store.set({ user: { phone, name, language: "en", city: "Lahore" } }),
  logout: () => store.set({ user: null }),
  updateUser: (patch: Partial<User>) => store.set((s) => ({ user: s.user ? { ...s.user, ...patch } : s.user })),
  workerSignup: (data: Omit<Worker, "id" | "verified" | "available" | "createdAt">): Worker => {
    const existing = state.workers.find((w) => w.phone === data.phone);
    if (existing) { store.set({ worker: existing }); return existing; }
    const w: Worker = {
      ...data,
      id: `W-${Date.now().toString(36).toUpperCase()}`,
      verified: false,
      available: true,
      createdAt: new Date().toISOString(),
    };
    store.set((s) => ({ workers: [w, ...s.workers], worker: w }));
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
  createOrder: (o: Omit<Order, "id" | "createdAt" | "status"> & { status?: Order["status"] }): Order => {
    const order: Order = {
      ...o,
      id: `KC-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      status: o.status ?? "pending",
    };
    store.set((s) => ({ orders: [order, ...s.orders] }));
    // Simulate progression
    setTimeout(() => actions.updateOrder(order.id, { status: "accepted" }), 1500);
    setTimeout(() => actions.updateOrder(order.id, { status: "on_the_way" }), 5000);
    return order;
  },
  updateOrder: (id: string, patch: Partial<Order>) =>
    store.set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)) })),
  toggleTheme: () => {
    const next = state.theme === "light" ? "dark" : "light";
    store.set({ theme: next });
    document.documentElement.classList.toggle("dark", next === "dark");
  },
  initTheme: () => {
    document.documentElement.classList.toggle("dark", state.theme === "dark");
  },
};
