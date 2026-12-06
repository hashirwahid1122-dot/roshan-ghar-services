import { createFileRoute } from "@tanstack/react-router";
import { Shell } from "@/components/Shell";
import { TopBar } from "@/components/TopBar";
import { actions, useStore } from "@/lib/store";
import { Bell, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { routeMetadata } from "@/lib/route-metadata";

export const Route = createFileRoute("/notifications")({
  component: Notifications,
  head: () => routeMetadata("Notifications | KaamConnect", "View booking updates and service notifications from KaamConnect."),
});

function Notifications() {
  const notifications = useStore((s) => s.notifications);
  useEffect(() => { actions.markNotificationsRead(); }, []);

  return (
    <Shell>
      <TopBar title="Notifications" back="/profile" />
      <div className="px-4 pt-3 pb-10">
        {notifications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
            <Bell className="mx-auto h-8 w-8 text-muted-foreground" />
            <p className="mt-2 text-sm font-medium">No notifications</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => (
              <div key={n.id} className="rounded-2xl border border-border bg-card p-3">
                <p className="text-sm font-semibold">{n.title}</p>
                <p className="text-xs text-muted-foreground">{n.body}</p>
                <p className="mt-1 text-[10px] text-muted-foreground">{new Date(n.createdAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}
