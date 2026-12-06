import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { actions, useStore, workerEarnings } from "@/lib/store";
import { getCategory } from "@/lib/data";
import { BadgeCheck, Clock, LogOut, MapPin, Wrench, Wallet, Briefcase, Star, Bell, BellRing, TrendingUp, ChevronRight } from "lucide-react";
import { toast } from "sonner";
import { useWorkerPush, useNotificationPermissionState } from "@/hooks/useWorkerPush";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/worker/")({
  component: WorkerHome,
  head: () => routeMetadata("Worker Dashboard | KaamConnect Pro", "Manage availability, job requests, earnings, and customer updates on KaamConnect Pro."),
});

function WorkerHome() {
  const worker = useStore((s) => s.worker);
  const orders = useStore((s) => s.orders);
  const notifications = useStore((s) => s.notifications);
  const navigate = useNavigate();

  useWorkerPush();
  const [perm, askPerm] = useNotificationPermissionState();

  if (!worker) {
    return (
      <Shell hideNav>
        <div className="px-5 pt-16 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <Wrench className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-xl font-bold">KaamConnect for Workers</h1>
          <p className="mt-1 text-sm text-muted-foreground">Find jobs near you and grow your income.</p>
          <div className="mt-6 space-y-2">
            <Button className="w-full" size="lg" onClick={() => navigate({ to: "/worker/signup" })}>Register as a worker</Button>
            <Button className="w-full" size="lg" variant="outline" onClick={() => navigate({ to: "/worker/login" })}>I already have an account</Button>
          </div>
          <Link to="/" className="mt-6 inline-block text-sm text-muted-foreground">← Back to customer app</Link>
        </div>
      </Shell>
    );
  }

  if (worker.status === "pending" || worker.status === "rejected") {
    navigate({ to: "/worker/pending" });
    return null;
  }

  const cat = getCategory(worker.categoryId);
  const e = workerEarnings(orders, worker.id);
  const myOrders = orders.filter((o) => o.workerId === worker.id);
  const pending = myOrders.filter((o) => ["pending", "accepted"].includes(o.status)).length;
  const active = myOrders.filter((o) => ["on_the_way", "in_progress"].includes(o.status)).length;
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <Shell hideNav>
      <header className="brand-gradient rounded-b-3xl px-5 py-6 text-white">
        <div className="flex items-center gap-3">
          {worker.avatar
            ? <img src={worker.avatar} className="h-14 w-14 rounded-full object-cover ring-2 ring-white/30" alt="" />
            : <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20 text-xl font-bold">{worker.name.slice(0, 1).toUpperCase()}</div>}
          <div className="flex-1">
            <p className="text-lg font-semibold">{worker.name}</p>
            <p className="flex items-center gap-1 text-xs opacity-90"><MapPin className="h-3 w-3" /> {worker.area}, {worker.city}</p>
          </div>
          <span className="flex items-center gap-1 rounded-full bg-white/20 px-2 py-1 text-[11px]"><BadgeCheck className="h-3 w-3" /> Verified</span>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-2xl bg-white/15 p-3 backdrop-blur">
          <div>
            <p className="text-sm font-medium">{worker.available ? "Online — accepting jobs" : "Offline"}</p>
            <p className="text-[11px] opacity-80">Toggle to receive new bookings</p>
          </div>
          <Switch checked={worker.available} onCheckedChange={(v) => { actions.updateWorker({ available: v }); toast.success(v ? "You're online" : "You're offline"); }} />
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <Hero label="Total" value={`Rs ${e.total.toLocaleString()}`} />
          <Hero label="This week" value={`Rs ${e.weekly.toLocaleString()}`} />
          <Hero label="This month" value={`Rs ${e.monthly.toLocaleString()}`} />
        </div>
      </header>

      <div className="space-y-3 px-4 pt-5 pb-10">
        {perm !== "granted" && perm !== "unsupported" && (
          <button onClick={askPerm} className="flex w-full items-center justify-between rounded-2xl border border-primary/30 bg-primary/5 p-3 text-left">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15"><BellRing className="h-4 w-4 text-primary" /></span>
              <div>
                <p className="text-sm font-semibold">Enable push notifications</p>
                <p className="text-[11px] text-muted-foreground">Get alerted instantly for new job requests</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-primary">Enable</span>
          </button>
        )}
        <div className="grid grid-cols-2 gap-3">
          <StatCard icon={Wallet} label="Wallet balance" value={`Rs ${worker.walletBalance.toLocaleString()}`} hint="Withdraw anytime" onClick={() => navigate({ to: "/worker/earnings" })} />
          <StatCard icon={Star} label="Rating" value={worker.rating ? worker.rating.toFixed(1) : "—"} hint={`${worker.ratingCount} reviews`} />
          <StatCard icon={Briefcase} label="Completed" value={e.completedCount} hint="Lifetime jobs" />
          <StatCard icon={TrendingUp} label="Active" value={active} hint={`${pending} pending`} onClick={() => navigate({ to: "/worker/jobs" })} />
        </div>

        <button onClick={() => navigate({ to: "/worker/jobs" })}
          className="flex w-full items-center justify-between rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10"><Briefcase className="h-5 w-5 text-primary" /></span>
            <div className="text-left">
              <p className="text-sm font-semibold">Job management</p>
              <p className="text-xs text-muted-foreground">{pending} pending · {active} active</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>

        <button onClick={() => navigate({ to: "/worker/earnings" })}
          className="flex w-full items-center justify-between rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10"><Wallet className="h-5 w-5 text-primary" /></span>
            <div className="text-left">
              <p className="text-sm font-semibold">Earnings & withdrawal</p>
              <p className="text-xs text-muted-foreground">Rs {worker.walletBalance.toLocaleString()} available</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>

        <button onClick={() => { actions.markNotificationsRead(); }}
          className="flex w-full items-center justify-between rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-3">
            <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Bell className="h-5 w-5 text-primary" />
              {unread > 0 && <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">{unread}</span>}
            </span>
            <div className="text-left">
              <p className="text-sm font-semibold">Notifications</p>
              <p className="text-xs text-muted-foreground">{notifications.length} total</p>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground" />
        </button>

        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Your profile</p>
          <p className="mt-1 text-base font-semibold">{cat?.name ?? worker.categoryId} · Rs {worker.hourlyRate}/hr</p>
          <p className="text-xs text-muted-foreground">{worker.experience} yrs · {worker.availability ?? "Flexible"} · CNIC {worker.cnic}</p>
        </div>

        <button onClick={() => { actions.workerLogout(); navigate({ to: "/worker/login" }); }}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card p-3 text-sm font-medium text-destructive">
          <LogOut className="h-4 w-4" /> Log out
        </button>
      </div>
    </Shell>
  );
}

function Hero({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/15 p-2 backdrop-blur">
      <p className="text-[10px] uppercase tracking-wider opacity-80">{label}</p>
      <p className="text-sm font-bold">{value}</p>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, hint, onClick }: any) {
  return (
    <button onClick={onClick} className="rounded-2xl border border-border bg-card p-4 text-left">
      <Icon className="h-5 w-5 text-primary" />
      <p className="mt-2 text-lg font-bold">{value}</p>
      <p className="text-xs font-medium">{label}</p>
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </button>
  );
}
