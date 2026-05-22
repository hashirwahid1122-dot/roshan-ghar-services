import { Link, useLocation } from "@tanstack/react-router";
import { Home, ClipboardList, Sparkles, User } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { to: "/", label: "Home", icon: Home },
  { to: "/orders", label: "Orders", icon: ClipboardList },
  { to: "/emergency", label: "SOS", icon: Sparkles },
  { to: "/profile", label: "Profile", icon: User },
];

export function BottomNav() {
  const { pathname } = useLocation();
  return (
    <nav className="sticky bottom-0 z-40 mt-6 border-t border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <ul className="mx-auto grid max-w-[480px] grid-cols-4">
        {tabs.map((t) => {
          const active = pathname === t.to || (t.to !== "/" && pathname.startsWith(t.to));
          const Icon = t.icon;
          const isSOS = t.to === "/emergency";
          return (
            <li key={t.to} className="flex">
              <Link
                to={t.to}
                className={cn(
                  "flex w-full flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors",
                  active ? "text-primary" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full transition-all",
                    isSOS && "bg-destructive text-destructive-foreground shadow-lg shadow-destructive/30 -mt-5 h-12 w-12",
                    !isSOS && active && "bg-primary/10",
                  )}
                >
                  <Icon className={cn("h-5 w-5", isSOS && "h-6 w-6")} />
                </span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
