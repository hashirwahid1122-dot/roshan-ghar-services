import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { store, useStore, type Order } from "@/lib/store";
import { getCategory } from "@/lib/data";

type Perm = "default" | "granted" | "denied" | "unsupported";

export function getNotificationPermission(): Perm {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission as Perm;
}

export async function requestNotificationPermission(): Promise<Perm> {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  if (Notification.permission === "granted" || Notification.permission === "denied") {
    return Notification.permission as Perm;
  }
  const p = await Notification.requestPermission();
  return p as Perm;
}

/**
 * Watches the order store and notifies the current worker whenever a new
 * pending job offer is addressed to them (or unassigned in their category).
 * Fires a browser Notification (if permission granted) and a sonner toast.
 */
export function useWorkerPush() {
  const worker = useStore((s) => s.worker);
  const seen = useRef<Set<string>>(new Set());
  const initialised = useRef(false);

  useEffect(() => {
    if (!worker || worker.status !== "approved") return;

    // Seed seen set with existing orders so we only react to NEW ones.
    if (!initialised.current) {
      store.get().orders.forEach((o) => seen.current.add(o.id));
      initialised.current = true;
    }

    const isOfferForMe = (o: Order) =>
      o.status === "pending" &&
      (o.workerId === worker.id || (!o.workerId && o.categoryId === worker.categoryId));

    const unsub = store.subscribe(() => {
      const orders = store.get().orders;
      for (const o of orders) {
        if (seen.current.has(o.id)) continue;
        seen.current.add(o.id);
        if (!isOfferForMe(o)) continue;
        notifyOffer(o);
      }
    });
    return () => { unsub(); };
  }, [worker?.id, worker?.status, worker?.categoryId]);
}

function notifyOffer(o: Order) {
  const cat = getCategory(o.categoryId);
  const title = `New job request · ${cat?.name ?? "Service"}`;
  const body = `${o.address} · Rs ${Math.round(o.total * 0.85).toLocaleString()} payout`;

  toast(title, {
    description: body,
    action: {
      label: "View",
      onClick: () => { window.location.href = "/worker/jobs"; },
    },
    duration: 10000,
  });

  if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
    try {
      const n = new Notification(title, {
        body,
        tag: o.id,
        icon: "/favicon.ico",
        badge: "/favicon.ico",
      });
      n.onclick = () => { window.focus(); window.location.href = "/worker/jobs"; };
    } catch {/* some browsers require ServiceWorker; ignore */}
  }

  // In-app vibration on mobile
  if (typeof navigator !== "undefined" && "vibrate" in navigator) {
    try { navigator.vibrate?.([120, 60, 120]); } catch {}
  }
}

export function useNotificationPermissionState(): [Perm, () => Promise<void>] {
  const [perm, setPerm] = useState<Perm>(() => getNotificationPermission());
  const ask = async () => {
    const p = await requestNotificationPermission();
    setPerm(p);
    if (p === "granted") toast.success("Push notifications enabled");
    else if (p === "denied") toast.error("Notifications blocked in browser settings");
  };
  useEffect(() => { setPerm(getNotificationPermission()); }, []);
  return [perm, ask];
}
