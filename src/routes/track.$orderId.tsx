import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { getCategory, getProvider } from "@/lib/data";
import { actions, useStore } from "@/lib/store";
import { Phone, MessageCircle, MapPin, CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/track/$orderId")({ component: TrackPage });

const steps: Array<{ key: any; label: string }> = [
  { key: "pending", label: "Booking received" },
  { key: "accepted", label: "Professional assigned" },
  { key: "on_the_way", label: "On the way" },
  { key: "in_progress", label: "Service in progress" },
  { key: "completed", label: "Completed" },
];
const order: any = { pending: 0, accepted: 1, on_the_way: 2, in_progress: 3, completed: 4, cancelled: -1 };

function TrackPage() {
  const { orderId } = useParams({ from: "/track/$orderId" });
  const o = useStore((s) => s.orders.find((x) => x.id === orderId));
  if (!o) return <Shell><TopBar title="Order not found" /></Shell>;
  const p = getProvider(o.providerId)!;
  const cat = getCategory(o.categoryId)!;
  const currentStep = order[o.status];

  return (
    <Shell hideNav>
      <TopBar title={`Order ${o.id}`} back="/orders" />

      {/* Map mock */}
      <div className="relative h-56 overflow-hidden bg-gradient-to-br from-emerald-50 to-green-100 dark:from-emerald-950 dark:to-green-900">
        <svg className="absolute inset-0 h-full w-full opacity-50" viewBox="0 0 400 200" fill="none">
          <path d="M0 120 Q100 60 200 110 T400 90" stroke="currentColor" className="text-primary" strokeWidth="3" strokeDasharray="6 4" />
          <circle cx="60" cy="130" r="6" className="fill-primary" />
          <circle cx="340" cy="80" r="8" className="fill-destructive" />
        </svg>
        <div className="absolute left-3 top-3 rounded-full bg-background/90 px-3 py-1 text-xs font-medium">
          ETA {Math.max(5, p.etaMin - 5)}–{p.etaMin} min
        </div>
        <div className="absolute right-3 top-3 flex h-3 w-3 items-center justify-center">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
        </div>
      </div>

      <div className="px-4 pt-4">
        {/* Provider card */}
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-base font-semibold text-primary">
            {p.name.split(" ").map((n) => n[0]).join("")}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{p.name}</p>
            <p className="truncate text-xs text-muted-foreground">{cat.name} · ⭐ {p.rating}</p>
          </div>
          <button className="flex h-10 w-10 items-center justify-center rounded-full border border-border"><Phone className="h-4 w-4" /></button>
          <Link to="/chat/$orderId" params={{ orderId: o.id }} className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground"><MessageCircle className="h-4 w-4" /></Link>
        </div>

        {/* Timeline */}
        <div className="mt-5 rounded-2xl border border-border bg-card p-4">
          {steps.map((s, i) => {
            const done = i <= currentStep;
            const active = i === currentStep;
            return (
              <div key={s.key} className="flex gap-3">
                <div className="flex flex-col items-center">
                  {done ? <CheckCircle2 className="h-5 w-5 text-primary" /> : <Circle className="h-5 w-5 text-muted-foreground/40" />}
                  {i < steps.length - 1 && <div className={`my-0.5 w-0.5 flex-1 ${done ? "bg-primary" : "bg-border"}`} style={{ minHeight: 24 }} />}
                </div>
                <div className="pb-4">
                  <p className={`text-sm ${active ? "font-semibold" : done ? "" : "text-muted-foreground"}`}>{s.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Address */}
        <div className="mt-3 flex items-start gap-2 rounded-2xl border border-border bg-card p-3 text-sm">
          <MapPin className="mt-0.5 h-4 w-4 text-primary" />
          <p>{o.address}</p>
        </div>

        {/* Summary */}
        <div className="mt-3 rounded-2xl border border-border bg-card p-4 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Payment</span><span className="font-medium capitalize">{o.payment}</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Scheduled</span><span className="font-medium">{o.scheduledAt}</span></div>
          <div className="mt-1 flex justify-between border-t border-border pt-1"><span>Total</span><span className="font-semibold">Rs {o.total}</span></div>
        </div>

        {o.status !== "completed" && o.status !== "cancelled" && (
          <div className="mt-4 flex gap-2 pb-6">
            <Button variant="outline" className="flex-1" onClick={() => actions.updateOrder(o.id, { status: "cancelled" })}>Cancel</Button>
            <Button className="flex-1" onClick={() => actions.updateOrder(o.id, { status: "completed" })}>Mark Completed</Button>
          </div>
        )}
        {o.status === "completed" && !o.rating && (
          <div className="mt-4 rounded-2xl border border-border bg-card p-4">
            <p className="text-sm font-semibold">How was your service?</p>
            <div className="mt-2 flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} onClick={() => actions.updateOrder(o.id, { rating: n })} className="text-2xl">⭐</button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Shell>
  );
}
