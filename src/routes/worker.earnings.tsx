import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { actions, useStore, workerEarnings } from "@/lib/store";
import { Wallet, ArrowDownToLine, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/worker/earnings")({
  component: Earnings,
  head: () => routeMetadata("Worker Earnings | KaamConnect Pro", "Review job earnings, wallet balance, and withdrawal requests on KaamConnect Pro."),
});

function Earnings() {
  const worker = useStore((s) => s.worker);
  const orders = useStore((s) => s.orders);
  const withdrawals = useStore((s) => s.withdrawals);
  const navigate = useNavigate();
  const [amount, setAmount] = useState("");

  if (!worker) { navigate({ to: "/worker/login" }); return null; }
  const e = workerEarnings(orders, worker.id);
  const mine = withdrawals.filter((w) => w.workerId === worker.id);

  const withdraw = () => {
    const n = Number(amount);
    if (!n || n < 500) return toast.error("Minimum withdrawal is Rs 500");
    if (n > worker.walletBalance) return toast.error("Insufficient balance");
    actions.requestWithdrawal(n);
    setAmount("");
    toast.success("Withdrawal requested");
  };

  return (
    <Shell hideNav>
      <TopBar title="Earnings" back="/worker" />
      <div className="px-4 pt-3 pb-10 space-y-3">
        <div className="brand-gradient rounded-2xl p-5 text-white">
          <p className="text-xs uppercase tracking-wider opacity-80">Wallet balance</p>
          <p className="mt-1 text-3xl font-bold">Rs {worker.walletBalance.toLocaleString()}</p>
          <p className="mt-1 text-xs opacity-80">Payout via {worker.payout?.method ?? "—"} · {worker.payout?.account}</p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Stat label="Total" value={`Rs ${e.total.toLocaleString()}`} />
          <Stat label="Month" value={`Rs ${e.monthly.toLocaleString()}`} />
          <Stat label="Week" value={`Rs ${e.weekly.toLocaleString()}`} />
        </div>

        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-sm font-semibold">Request withdrawal</p>
          <p className="mt-0.5 text-xs text-muted-foreground">Min Rs 500 · Processed in 1–2 working days</p>
          <div className="mt-3 flex gap-2">
            <Input inputMode="numeric" placeholder="Amount" value={amount}
              onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))} />
            <Button onClick={withdraw}><ArrowDownToLine className="mr-1 h-4 w-4" /> Withdraw</Button>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[500, 1000, 2000, 5000].map((n) => (
              <button key={n} onClick={() => setAmount(String(n))}
                className="rounded-full border border-border px-2.5 py-1 text-[11px]">Rs {n}</button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="mb-2 text-sm font-semibold">Withdrawal history</p>
          {mine.length === 0
            ? <p className="text-xs text-muted-foreground">No withdrawals yet</p>
            : <ul className="space-y-2">{mine.map((w) => (
                <li key={w.id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium">Rs {w.amount.toLocaleString()}</p>
                    <p className="text-[11px] text-muted-foreground">{new Date(w.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] ${w.status === "paid" ? "bg-primary/10 text-primary" : "bg-amber-500/10 text-amber-700"}`}>
                    {w.status === "paid" ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />} {w.status}
                  </span>
                </li>
              ))}</ul>}
        </div>

        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="mb-2 text-sm font-semibold">Recent jobs ({e.completedCount})</p>
          {orders.filter((o) => o.workerId === worker.id && o.status === "completed").slice(0, 6).map((o) => (
            <div key={o.id} className="flex items-center justify-between border-b border-border py-2 text-sm last:border-0">
              <div>
                <p className="font-medium">{o.id}</p>
                <p className="text-[11px] text-muted-foreground">{new Date(o.createdAt).toLocaleDateString()}</p>
              </div>
              <p className="font-semibold text-primary">+ Rs {Math.round(o.total * 0.85)}</p>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-3">
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-bold">{value}</p>
    </div>
  );
}
