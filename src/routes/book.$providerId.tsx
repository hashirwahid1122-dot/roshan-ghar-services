import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getCategory, getProvider } from "@/lib/data";
import { actions, findWorkerProvider, useStore } from "@/lib/store";
import { toast } from "sonner";
import { Wallet, CheckCircle2, Banknote, CreditCard, MapPin as MapPinIcon } from "lucide-react";
import { AddressPicker } from "@/components/AddressPicker";

export const Route = createFileRoute("/book/$providerId")({ component: BookPage });

const slots = ["ASAP", "Today 5 PM", "Today 7 PM", "Tomorrow 10 AM", "Tomorrow 2 PM", "Sat 11 AM"];
const payments = [
  { id: "cash", label: "Cash on completion", icon: Banknote },
  { id: "easypaisa", label: "Easypaisa", icon: Wallet },
  { id: "jazzcash", label: "JazzCash", icon: Wallet },
  { id: "card", label: "Debit / Credit Card", icon: CreditCard },
] as const;

function BookPage() {
  const { providerId } = useParams({ from: "/book/$providerId" });
  const workers = useStore((s) => s.workers);
  const p = getProvider(providerId) ?? findWorkerProvider(workers, providerId);
  const isRealWorker = providerId.startsWith("W-");
  const user = useStore((s) => s.user);
  const navigate = useNavigate();
  const [slot, setSlot] = useState(slots[0]);
  const initialAddr = user?.addresses[0];
  const [picked, setPicked] = useState<{ address: string; lat?: number; lng?: number }>({
    address: initialAddr?.line ?? "",
    lat: initialAddr?.lat,
    lng: initialAddr?.lng,
  });
  const [savedId, setSavedId] = useState<string | null>(initialAddr?.id ?? null);
  const [notes, setNotes] = useState("");
  const [pay, setPay] = useState<typeof payments[number]["id"]>("cash");
  const [promo, setPromo] = useState("");

  if (!p) return <Shell><TopBar title="Not found" /></Shell>;
  const cat = getCategory(p.categoryId)!;
  const visitFee = 200;
  const discount = promo.toUpperCase() === "FIRST200" ? 200 : 0;
  const total = p.priceFrom + visitFee - discount;

  const confirm = () => {
    if (!user) { toast.error("Please login first"); navigate({ to: "/login" }); return; }
    if (picked.address.trim().length < 6) return toast.error("Set a valid address");
    const order = actions.createOrder({
      providerId: p.id, categoryId: p.categoryId, scheduledAt: slot,
      address: picked.address, lat: picked.lat, lng: picked.lng,
      notes, payment: pay, total,
      workerId: isRealWorker ? p.id : undefined,
    });
    toast.success(isRealWorker ? "Request sent — awaiting worker confirmation" : "Booking confirmed!");
    navigate({ to: "/track/$orderId", params: { orderId: order.id } });
  };

  return (
    <Shell hideNav>
      <TopBar title="Book service" back={`/provider/${p.id}`} />
      <div className="px-4 pt-4 pb-36">
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: `${cat.color}1a` }}>
            <cat.icon className="h-5 w-5" style={{ color: cat.color }} />
          </span>
          <div>
            <p className="text-sm font-semibold">{cat.name}</p>
            <p className="text-xs text-muted-foreground">{p.name} · Rs {p.priceFrom}+</p>
          </div>
        </div>

        <Section title="When?">
          <div className="flex flex-wrap gap-2">
            {slots.map((s) => (
              <button key={s} onClick={() => setSlot(s)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${slot === s ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"}`}>
                {s}
              </button>
            ))}
          </div>
        </Section>

        <Section title="Address">
          {user && user.addresses.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {user.addresses.map((a) => (
                <button key={a.id} onClick={() => { setSavedId(a.id); setPicked({ address: a.line, lat: a.lat, lng: a.lng }); }}
                  className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${savedId === a.id ? "border-primary bg-primary/10" : "border-border bg-card"}`}>
                  <MapPinIcon className="h-3 w-3" /> {a.label}
                </button>
              ))}
              <button onClick={() => setSavedId(null)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium ${savedId === null ? "border-primary bg-primary/10" : "border-border bg-card"}`}>
                + New
              </button>
            </div>
          )}
          {savedId === null && <AddressPicker value={picked} onChange={(v) => setPicked(v)} />}
        </Section>

        <Section title="Notes (optional)">
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Describe the issue..." />
        </Section>

        <Section title="Promo code">
          <div className="flex gap-2">
            <Input value={promo} onChange={(e) => setPromo(e.target.value.toUpperCase())} placeholder="FIRST200" />
            <Button variant="secondary" onClick={() => toast.success(discount ? `Applied: -Rs ${discount}` : "Try FIRST200")}>Apply</Button>
          </div>
        </Section>

        <Section title="Payment method">
          <div className="space-y-2">
            {payments.map((m) => (
              <button key={m.id} onClick={() => setPay(m.id)}
                className={`flex w-full items-center gap-3 rounded-2xl border p-3 text-left text-sm transition ${pay === m.id ? "border-primary bg-primary/5" : "border-border bg-card"}`}>
                <m.icon className="h-4 w-4 text-primary" />
                <span className="flex-1 font-medium">{m.label}</span>
                {pay === m.id && <CheckCircle2 className="h-4 w-4 text-primary" />}
              </button>
            ))}
          </div>
        </Section>

        <div className="mt-5 rounded-2xl border border-border bg-card p-4 text-sm">
          <Row label="Service" value={`Rs ${p.priceFrom}`} />
          <Row label="Visit fee" value={`Rs ${visitFee}`} />
          {discount > 0 && <Row label={`Promo ${promo}`} value={`- Rs ${discount}`} green />}
          <div className="my-2 border-t border-border" />
          <Row label="Total" value={`Rs ${total}`} bold />
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[480px] border-t border-border bg-background/95 p-3 backdrop-blur">
        <Button size="lg" className="w-full" onClick={confirm}>Confirm Booking · Rs {total}</Button>
      </div>
    </Shell>
  );
}

function Section({ title, children }: any) {
  return (
    <div className="mt-5">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</p>
      {children}
    </div>
  );
}
function Row({ label, value, bold, green }: { label: string; value: string; bold?: boolean; green?: boolean }) {
  return (
    <div className="flex items-center justify-between py-0.5">
      <span className={bold ? "font-semibold" : "text-muted-foreground"}>{label}</span>
      <span className={`${bold ? "text-base font-bold" : ""} ${green ? "text-primary" : ""}`}>{value}</span>
    </div>
  );
}
