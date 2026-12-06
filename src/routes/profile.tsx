import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { actions, useStore } from "@/lib/store";
import { ChevronRight, LogOut, Moon, Sun, Globe, Gift, Crown, ShieldCheck, MapPin, Bell, CreditCard, HelpCircle, Heart, ClipboardList, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
  head: () => routeMetadata("Your Profile | KaamConnect", "Manage your KaamConnect account, saved places, payment methods, and preferences."),
});

function ProfilePage() {
  const user = useStore((s) => s.user);
  const theme = useStore((s) => s.theme);
  const orders = useStore((s) => s.orders);
  const unread = useStore((s) => s.notifications.filter((n) => !n.read).length);
  const navigate = useNavigate();

  if (!user) {
    return (
      <Shell>
        <div className="px-5 pt-10 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-2xl">👋</div>
          <h1 className="text-xl font-bold">Login to KaamConnect</h1>
          <p className="mt-1 text-sm text-muted-foreground">Book services, track orders, and earn rewards.</p>
          <div className="mt-6 space-y-2">
            <Button className="w-full" size="lg" onClick={() => navigate({ to: "/login" })}>Login</Button>
            <Button className="w-full" size="lg" variant="outline" onClick={() => navigate({ to: "/signup" })}>Create an account</Button>
          </div>
        </div>
      </Shell>
    );
  }

  const switchLang = () => {
    actions.updateUser({ language: user.language === "en" ? "ur" : "en" });
    toast.success(`Language: ${user.language === "en" ? "اردو" : "English"}`);
  };

  return (
    <Shell>
      <header className="brand-gradient rounded-b-3xl px-5 py-6 text-white">
        <div className="flex items-center gap-3">
          {user.avatar
            ? <img src={user.avatar} className="h-14 w-14 rounded-full object-cover ring-2 ring-white/30" alt="" />
            : <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20 text-xl font-bold">{(user.name ?? "U").slice(0, 1).toUpperCase()}</div>}
          <div>
            <p className="text-lg font-semibold">{user.name ?? "KaamConnect User"}</p>
            <p className="text-xs opacity-90">{user.phone}{user.email ? ` · ${user.email}` : ""}</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-white/15 p-3 text-center text-xs backdrop-blur">
          <Stat label="Orders" value={orders.length} />
          <Stat label="Addresses" value={user.addresses.length} />
          <Stat label="Favorites" value={user.favorites.length} />
        </div>
      </header>

      <div className="px-4 pt-5">
        <Card>
          <Row icon={ClipboardList} label="Booking history" onClick={() => navigate({ to: "/orders" })} />
          <Row icon={MapPin} label="Saved addresses" hint={`${user.addresses.length} saved`} onClick={() => navigate({ to: "/addresses" })} />
          <Row icon={Heart} label="Favorite workers" hint={`${user.favorites.length} saved`} onClick={() => navigate({ to: "/favorites" })} />
          <Row icon={CreditCard} label="Payment methods" hint={`${user.paymentMethods.length} methods`} onClick={() => navigate({ to: "/payment-methods" })} />
          <Row icon={Bell} label="Notifications" hint={unread > 0 ? `${unread} unread` : "All read"} onClick={() => navigate({ to: "/notifications" })} />
        </Card>

        <Card>
          <Row icon={Crown} label="KaamConnect Plus" hint="Free visits & priority" onClick={() => toast("Coming soon: subscription plan")} />
          <Row icon={Gift} label="Refer & earn Rs 300" onClick={() => toast.success("Share code: KAAM-USER")} />
        </Card>

        <Card>
          <Row icon={theme === "dark" ? Sun : Moon} label={theme === "dark" ? "Light mode" : "Dark mode"} onClick={actions.toggleTheme} />
          <Row icon={Globe} label={user.language === "en" ? "Language: English" : "Language: اردو"} onClick={switchLang} />
          <Row icon={ShieldCheck} label="Privacy & security" />
          <Row icon={HelpCircle} label="Help & support" />
          <Row icon={ShieldAlert} label="Admin panel" hint="For staff only" onClick={() => navigate({ to: "/admin" })} />
        </Card>

        <button onClick={() => { actions.logout(); navigate({ to: "/" }); }}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card p-3 text-sm font-medium text-destructive">
          <LogOut className="h-4 w-4" /> Log out
        </button>

        <p className="my-6 text-center text-[11px] text-muted-foreground">KaamConnect · v2.0 · Made in Pakistan 🇵🇰</p>
      </div>
    </Shell>
  );
}

function Stat({ label, value }: { label: string; value: any }) {
  return <div><p className="text-base font-semibold">{value}</p><p className="text-[10px] opacity-80">{label}</p></div>;
}
function Card({ children }: { children: any }) {
  return <div className="mb-3 overflow-hidden rounded-2xl border border-border bg-card">{children}</div>;
}
function Row({ icon: Icon, label, hint, onClick }: any) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 border-b border-border px-4 py-3.5 text-left last:border-b-0 hover:bg-muted/40">
      <Icon className="h-4 w-4 text-primary" />
      <div className="flex-1">
        <p className="text-sm font-medium">{label}</p>
        {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      </div>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </button>
  );
}
