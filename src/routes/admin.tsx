import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { actions, useStore } from "@/lib/store";
import { getCategory } from "@/lib/data";
import { ShieldCheck, CheckCircle2, XCircle, Ban, LogOut, Eye, Users, Briefcase, AlertTriangle, ArrowDownToLine, Wallet } from "lucide-react";
import { toast } from "sonner";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/admin")({
  component: Admin,
  head: () => routeMetadata("KaamConnect Admin Console", "Review workers, bookings, payouts, and customer complaints in KaamConnect."),
});

function Admin() {
  const isAdmin = useStore((s) => s.isAdmin);
  const workers = useStore((s) => s.workers);
  const orders = useStore((s) => s.orders);
  const withdrawals = useStore((s) => s.withdrawals);
  const complaints = useStore((s) => s.complaints);
  const [pin, setPin] = useState("");
  const navigate = useNavigate();

  if (!isAdmin) {
    return (
      <Shell hideNav>
        <TopBar title="Admin login" back="/" />
        <div className="px-5 pt-12">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
            <ShieldCheck className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-center text-xl font-bold">Admin panel</h1>
          <p className="mt-1 text-center text-xs text-muted-foreground">Enter the 4-digit PIN (demo: 1234)</p>
          <Input className="mt-6" type="password" inputMode="numeric" maxLength={4} placeholder="••••"
            value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 4))} />
          <Button className="mt-3 w-full" size="lg" disabled={pin.length < 4}
            onClick={() => { if (actions.adminLogin(pin)) toast.success("Welcome, admin"); else toast.error("Wrong PIN"); }}>
            Login
          </Button>
        </div>
      </Shell>
    );
  }

  const pending = workers.filter((w) => w.status === "pending");
  const pendingWd = withdrawals.filter((w) => w.status === "pending");
  const openComplaints = complaints.filter((c) => c.status === "open");
  const revenue = orders.filter((o) => o.status === "completed").reduce((a, o) => a + o.total, 0);

  return (
    <Shell hideNav>
      <header className="brand-gradient rounded-b-3xl px-5 py-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-widest opacity-80">Admin</p>
            <h1 className="text-xl font-bold">KaamConnect Console</h1>
          </div>
          <button onClick={() => { actions.adminLogout(); navigate({ to: "/" }); }} className="rounded-full bg-white/15 p-2"><LogOut className="h-4 w-4" /></button>
        </div>
        <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
          <KPI label="Workers" value={workers.length} />
          <KPI label="Orders" value={orders.length} />
          <KPI label="Revenue" value={`Rs ${(revenue / 1000).toFixed(1)}k`} />
          <KPI label="Open" value={openComplaints.length + pending.length} />
        </div>
      </header>

      <div className="px-4 pt-4 pb-10">
        <Tabs defaultValue="verify">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="verify"><ShieldCheck className="h-3.5 w-3.5" /></TabsTrigger>
            <TabsTrigger value="workers"><Users className="h-3.5 w-3.5" /></TabsTrigger>
            <TabsTrigger value="orders"><Briefcase className="h-3.5 w-3.5" /></TabsTrigger>
            <TabsTrigger value="wd"><Wallet className="h-3.5 w-3.5" /></TabsTrigger>
            <TabsTrigger value="comp"><AlertTriangle className="h-3.5 w-3.5" /></TabsTrigger>
          </TabsList>

          <TabsContent value="verify" className="mt-3 space-y-2">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Pending verification ({pending.length})</p>
            {pending.length === 0 ? <Empty msg="No pending workers" /> :
              pending.map((w) => (
                <div key={w.id} className="rounded-2xl border border-border bg-card p-3">
                  <div className="flex items-center gap-3">
                    {w.avatar ? <img src={w.avatar} className="h-10 w-10 rounded-full object-cover" alt="" /> : <div className="h-10 w-10 rounded-full bg-primary/10" />}
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{w.name}</p>
                      <p className="text-[11px] text-muted-foreground">{getCategory(w.categoryId)?.name} · {w.area}, {w.city} · CNIC {w.cnic}</p>
                    </div>
                  </div>
                  {(w.cnicFront || w.cnicBack) && (
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {w.cnicFront && <img src={w.cnicFront} className="h-20 w-full rounded-lg border border-border object-cover" alt="CNIC front" />}
                      {w.cnicBack && <img src={w.cnicBack} className="h-20 w-full rounded-lg border border-border object-cover" alt="CNIC back" />}
                    </div>
                  )}
                  <div className="mt-3 flex gap-2">
                    <Button variant="outline" className="flex-1" onClick={() => { actions.rejectWorker(w.id); toast("Rejected"); }}><XCircle className="mr-1 h-4 w-4" /> Reject</Button>
                    <Button className="flex-1" onClick={() => { actions.approveWorker(w.id); toast.success("Approved"); }}><CheckCircle2 className="mr-1 h-4 w-4" /> Approve</Button>
                  </div>
                </div>
              ))}
          </TabsContent>

          <TabsContent value="workers" className="mt-3 space-y-2">
            <p className="text-xs font-semibold uppercase text-muted-foreground">All workers ({workers.length})</p>
            {workers.map((w) => (
              <div key={w.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
                <div className="flex-1">
                  <p className="text-sm font-semibold">{w.name} <span className="ml-1 rounded-full bg-secondary px-1.5 py-0.5 text-[10px]">{w.status}</span></p>
                  <p className="text-[11px] text-muted-foreground">{getCategory(w.categoryId)?.name} · ⭐{w.rating || "—"} · Rs {w.walletBalance}</p>
                </div>
                <button onClick={() => { actions.blockWorker(w.id); toast("Worker blocked"); }} className="p-2 text-destructive"><Ban className="h-4 w-4" /></button>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="orders" className="mt-3 space-y-2">
            <p className="text-xs font-semibold uppercase text-muted-foreground">All orders ({orders.length})</p>
            {orders.slice(0, 50).map((o) => (
              <div key={o.id} className="rounded-2xl border border-border bg-card p-3 text-sm">
                <div className="flex justify-between">
                  <p className="font-semibold">{o.id}</p>
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px]">{o.status}</span>
                </div>
                <p className="text-[11px] text-muted-foreground">{getCategory(o.categoryId)?.name} · Rs {o.total} · {new Date(o.createdAt).toLocaleString()}</p>
              </div>
            ))}
          </TabsContent>

          <TabsContent value="wd" className="mt-3 space-y-2">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Withdrawals ({pendingWd.length} pending)</p>
            {withdrawals.map((w) => {
              const wkr = workers.find((x) => x.id === w.workerId);
              return (
                <div key={w.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
                  <ArrowDownToLine className="h-4 w-4 text-primary" />
                  <div className="flex-1">
                    <p className="text-sm font-semibold">Rs {w.amount.toLocaleString()} — {wkr?.name ?? "Unknown"}</p>
                    <p className="text-[11px] text-muted-foreground">{wkr?.payout?.method} {wkr?.payout?.account} · {new Date(w.createdAt).toLocaleDateString()}</p>
                  </div>
                  {w.status === "pending"
                    ? <Button size="sm" onClick={() => { actions.payoutWithdrawal(w.id); toast.success("Marked paid"); }}>Mark paid</Button>
                    : <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">{w.status}</span>}
                </div>
              );
            })}
            {withdrawals.length === 0 && <Empty msg="No withdrawals" />}
          </TabsContent>

          <TabsContent value="comp" className="mt-3 space-y-2">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Complaints ({openComplaints.length} open)</p>
            {complaints.length === 0 ? <Empty msg="No complaints filed" /> :
              complaints.map((c) => (
                <div key={c.id} className="rounded-2xl border border-border bg-card p-3">
                  <p className="text-sm font-semibold">{c.subject}</p>
                  <p className="text-xs text-muted-foreground">{c.body}</p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[10px] text-muted-foreground">{new Date(c.createdAt).toLocaleDateString()} · {c.fromUserPhone}</span>
                    {c.status === "open"
                      ? <Button size="sm" variant="outline" onClick={() => actions.resolveComplaint(c.id)}>Resolve</Button>
                      : <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] text-primary">Resolved</span>}
                  </div>
                </div>
              ))}
          </TabsContent>
        </Tabs>
      </div>
    </Shell>
  );
}

function KPI({ label, value }: { label: string; value: any }) {
  return <div className="rounded-xl bg-white/15 p-2 backdrop-blur"><p className="text-sm font-bold">{value}</p><p className="text-[10px] opacity-80">{label}</p></div>;
}
function Empty({ msg }: { msg: string }) {
  return <div className="rounded-2xl border border-dashed border-border bg-card p-6 text-center text-xs text-muted-foreground">{msg}</div>;
}
