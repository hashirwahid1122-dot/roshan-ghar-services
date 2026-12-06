import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { getCategory, getProvider } from "@/lib/data";
import { useStore } from "@/lib/store";
import { ClipboardList, ChevronRight } from "lucide-react";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/orders")({
  component: OrdersPage,
  head: () => routeMetadata("Your Bookings | KaamConnect", "Review and track your home service bookings with KaamConnect."),
});

const statusLabel: Record<string, { label: string; color: string }> = {
  pending: { label: "Pending", color: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  accepted: { label: "Accepted", color: "bg-blue-500/15 text-blue-700 dark:text-blue-300" },
  on_the_way: { label: "On the way", color: "bg-primary/15 text-primary" },
  in_progress: { label: "In progress", color: "bg-primary/15 text-primary" },
  completed: { label: "Completed", color: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
  cancelled: { label: "Cancelled", color: "bg-destructive/15 text-destructive" },
};

function OrdersPage() {
  const orders = useStore((s) => s.orders);

  return (
    <Shell>
      <div className="px-5 pt-6">
        <h1 className="text-2xl font-bold">Your orders</h1>
        <p className="mt-1 text-sm text-muted-foreground">Track and manage your bookings.</p>
      </div>

      <div className="px-4 pt-4">
        {orders.length === 0 ? (
          <div className="mt-10 flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary"><ClipboardList className="h-7 w-7 text-muted-foreground" /></div>
            <p className="mt-4 font-semibold">No orders yet</p>
            <p className="mt-1 max-w-[260px] text-sm text-muted-foreground">Book your first service from the home screen and it will show here.</p>
            <Link to="/" className="mt-4 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground">Explore services</Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {orders.map((o) => {
              const cat = getCategory(o.categoryId)!;
              const p = getProvider(o.providerId)!;
              const s = statusLabel[o.status];
              return (
                <Link key={o.id} to="/track/$orderId" params={{ orderId: o.id }} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl" style={{ background: `${cat.color}1a` }}>
                    <cat.icon className="h-5 w-5" style={{ color: cat.color }} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-semibold">{cat.name}</p>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${s.color}`}>{s.label}</span>
                    </div>
                    <p className="truncate text-xs text-muted-foreground">{p.name} · {o.scheduledAt} · Rs {o.total}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </Shell>
  );
}
