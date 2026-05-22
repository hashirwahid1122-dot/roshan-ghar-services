import { ReactNode, useEffect } from "react";
import { BottomNav } from "./BottomNav";
import { actions } from "@/lib/store";

export function Shell({ children, hideNav }: { children: ReactNode; hideNav?: boolean }) {
  useEffect(() => { actions.initTheme(); }, []);
  return (
    <div className="app-shell flex flex-col">
      <main className="flex-1 pb-2">{children}</main>
      {!hideNav && <BottomNav />}
    </div>
  );
}
