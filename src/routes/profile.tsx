import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { actions, useStore } from "@/lib/store";
import {
  ChevronRight, LogOut, LogIn, Moon, Sun, Globe, Gift, Crown, ShieldCheck,
  MapPin, Bell, CreditCard, HelpCircle, Heart, ClipboardList, ShieldAlert,
  Briefcase, UserPlus,
} from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/profile")({ component: ProfilePage });

function ProfilePage() {
  const user = useStore((s) => s.user);
  const theme = useStore((s) => s.theme);
  const orders = useStore((s) => s.orders);
  const unread = useStore((s) => s.notifications.filter((n) => !n.read).length);
  const navigate = useNavigate();

  const switchLang = () => {
    if (!user) return toast("Sign in to change language preference");
    actions.updateUser({ language: user.language === "en" ? "ur" : "en" });
    toast.success(`Language: ${user.language === "en" ? "اردو" : "English"}`);
  };

  const needAuth = (path: string) => {
    if (!user) {
      toast("Please sign in to continue");
      navigate({ to: "/login" });
      return;
    }
    navigate({ to: path });
  };

  return (
    <Shell>
      {/* Header */}
      {user ? (
        <header className="brand-gradient rounded-b-3xl px-5 py-6 text-white">
          <div className="flex items-center gap-3">
            {user.avatar
              ? <img src={user.avatar} className="h-14 w-14 rounded-full object-cover ring-2 ring-white/30" alt="" />
              : <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/20 text-xl font-bold">{(user.name ?? "U").slice(0, 1).toUpperCase()}</div>}
            <div className="min-w-0 flex-1">
              <p className="truncate text-lg font-semibold">{user.name ?? "KaamConnect User"}</p>
              <p className="truncate text-xs opacity-90">{user.phone}{user.email ? ` · ${user.email}` : ""}</p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-white/15 p-3 text-center text-xs backdrop-blur">
            <Stat label="Orders" value={orders.length} />
            <Stat label="Addresses" value={user.addresses.length} />
            <Stat label="Favorites" value={user.favorites.length} />
          </div>
        </header>
      ) : (
        <header className="brand-gradient rounded-b-3xl px-5 py-6 text-white">
          <p className="text-xs uppercase tracking-widest opacity-80">KaamConnect</p>
          <h1 className="mt-1 text-2xl font-bold leading-tight">Welcome 👋</h1>
          <p className="mt-1 text-sm opacity-90">Sign in to book services and track your orders.</p>
          <div className="mt-4 flex gap-2">
            <Button onClick={() => navigate({ to: "/login" })} className="flex-1 bg-white text-primary hover:bg-white/90">
              <LogIn className="mr-2 h-4 w-4" /> Login
            </Button>
            <Button onClick={() => navigate({ to: "/signup" })} variant="outline" className="flex-1 border-white/40 bg-white/10 text-white hover:bg-white/20">
              <UserPlus className="mr-2 h-4 w-4" /> Sign up
            </Button>
          </div>
        </header>
      )}

      <div className="px-4 pt-5">
        {/* Account */}
        <SectionLabel>Account</SectionLabel>
        <Card>
          <Row icon={ClipboardList} label="Booking history" onClick={() => needAuth("/orders")} />
          <Row icon={MapPin} label="Saved addresses" hint={user ? `${user.addresses.length} saved` : "Sign in required"} onClick={() => needAuth("/addresses")} />
          <Row icon={Heart} label="Favorite workers" hint={user ? `${user.favorites.length} saved` : "Sign in required"} onClick={() => needAuth("/favorites")} />
          <Row icon={CreditCard} label="Payment methods" hint={user ? `${user.paymentMethods.length} methods` : "Sign in required"} onClick={() => needAuth("/payment-methods")} />
          <Row icon={Bell} label="Notifications" hint={user && unread > 0 ? `${unread} unread` : "All read"} onClick={() => needAuth("/notifications")} />
        </Card>

        {/* Rewards */}
        <SectionLabel>Rewards</SectionLabel>
        <Card>
          <Row icon={Crown} label="KaamConnect Plus" hint="Free visits & priority" onClick={() => toast("Coming soon: subscription plan")} />
          <Row icon={Gift} label="Refer & earn Rs 300" onClick={() => toast.success("Share code: KAAM-USER")} />
        </Card>

        {/* Preferences */}
        <SectionLabel>Preferences</SectionLabel>
        <Card>
          <Row icon={theme === "dark" ? Sun : Moon} label={theme === "dark" ? "Light mode" : "Dark mode"} onClick={actions.toggleTheme} />
          <Row icon={Globe} label={user?.language === "ur" ? "Language: اردو" : "Language: English"} onClick={switchLang} />
        </Card>

        {/* Support */}
        <SectionLabel>Support</SectionLabel>
        <Card>
          <Row icon={ShieldCheck} label="Privacy & security" onClick={() => toast("Privacy policy: kaamconnect.pk/privacy")} />
          <Row icon={HelpCircle} label="Help & support" hint="Chat with us" onClick={() => toast("Support: support@kaamconnect.pk · 0800-KAAM")} />
          <Row icon={Briefcase} label="Become a service provider" onClick={() => navigate({ to: "/worker/signup" })} />
          <Row icon={ShieldAlert} label="Admin panel" hint="For staff only" onClick={() => navigate({ to: "/admin" })} />
        </Card>

        {user && (
          <button onClick={() => { actions.logout(); toast.success("Logged out"); navigate({ to: "/" }); }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card p-3 text-sm font-medium text-destructive">
            <LogOut className="h-4 w-4" /> Log out
          </button>
        )}

        <p className="my-6 text-center text-[11px] text-muted-foreground">KaamConnect · v2.0 · Made in Pakistan 🇵🇰</p>
      </div>
    </Shell>
  );
}

function Stat({ label, value }: { label: string; value: any }) {
  return <div><p className="text-base font-semibold">{value}</p><p className="text-[10px] opacity-80">{label}</p></div>;
}
function SectionLabel({ children }: { children: any }) {
  return <p className="mb-2 ml-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{children}</p>;
}
function Card({ children }: { children: any }) {
  return <div className="mb-4 overflow-hidden rounded-2xl border border-border bg-card">{children}</div>;
}
function Row({ icon: Icon, label, hint, onClick }: any) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 border-b border-border px-4 py-3.5 text-left last:border-b-0 hover:bg-muted/40 active:bg-muted">
      <Icon className="h-4 w-4 text-primary" />
      <div className="flex-1">
        <p className="text-sm font-medium">{label}</p>
        {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
      </div>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </button>
  );
}
