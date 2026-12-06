import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { actions, useStore } from "@/lib/store";
import { CreditCard, Wallet, Banknote, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/payment-methods")({
  component: PaymentMethods,
  head: () => routeMetadata("Payment Methods | KaamConnect", "Manage the payment methods available for KaamConnect service bookings."),
});

const icon = (t: string) => t === "card" ? CreditCard : t === "cash" ? Banknote : Wallet;

function PaymentMethods() {
  const user = useStore((s) => s.user);
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [type, setType] = useState<"card" | "easypaisa" | "jazzcash">("easypaisa");
  const [number, setNumber] = useState("");

  if (!user) { navigate({ to: "/login" }); return null; }

  const save = () => {
    if (number.replace(/\s/g, "").length < 6) return toast.error("Enter a valid account/card number");
    const last4 = number.replace(/\s/g, "").slice(-4);
    const label = type === "card" ? `Card •••• ${last4}` : type === "easypaisa" ? `Easypaisa •••• ${last4}` : `JazzCash •••• ${last4}`;
    actions.addPaymentMethod({ type, label, last4 });
    setAdding(false); setNumber("");
    toast.success("Payment method added");
  };

  return (
    <Shell>
      <TopBar title="Payment methods" back="/profile" />
      <div className="px-4 pt-3 pb-10 space-y-3">
        {user.paymentMethods.map((m) => {
          const Icon = icon(m.type);
          return (
            <div key={m.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
              <span className="rounded-lg bg-primary/10 p-2"><Icon className="h-4 w-4 text-primary" /></span>
              <p className="flex-1 text-sm font-medium">{m.label}</p>
              {m.type !== "cash" && (
                <button onClick={() => actions.removePaymentMethod(m.id)} className="p-2 text-destructive"><Trash2 className="h-4 w-4" /></button>
              )}
            </div>
          );
        })}

        {adding ? (
          <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
            <label className="block">
              <span className="mb-1 block text-xs font-medium">Type</span>
              <Select value={type} onValueChange={(v) => setType(v as any)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="easypaisa">Easypaisa</SelectItem>
                  <SelectItem value="jazzcash">JazzCash</SelectItem>
                  <SelectItem value="card">Debit / Credit card</SelectItem>
                </SelectContent>
              </Select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium">{type === "card" ? "Card number" : "Mobile account number"}</span>
              <Input inputMode="numeric" value={number} onChange={(e) => setNumber(e.target.value)} placeholder={type === "card" ? "4111 1111 1111 1111" : "03xx xxxxxxx"} />
            </label>
            <p className="text-[11px] text-muted-foreground">Demo only — no real payment processed.</p>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setAdding(false)}>Cancel</Button>
              <Button className="flex-1" onClick={save}>Save</Button>
            </div>
          </div>
        ) : (
          <Button className="w-full" onClick={() => setAdding(true)}><Plus className="mr-1 h-4 w-4" /> Add method</Button>
        )}
      </div>
    </Shell>
  );
}
