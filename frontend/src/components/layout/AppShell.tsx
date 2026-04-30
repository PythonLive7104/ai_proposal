import type { ReactNode } from "react";
import { useCallback, useEffect, useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";

import { CommandPalette } from "@/components/layout/CommandPalette";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/store/authStore";

type Props = { title: string; children?: ReactNode; actions?: ReactNode };

export function AppShell({ title, children, actions }: Props) {
  const navigate = useNavigate();
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const togglePalette = useCallback(() => setPaletteOpen((v) => !v), []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;
      if (meta && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Topbar title={title} onOpenPalette={togglePalette}>
          {actions}
          <Button
            variant="ghost"
            className="hidden sm:inline-flex"
            onClick={() => {
              clearAuth();
              navigate("/");
            }}
          >
            Sign out
          </Button>
        </Topbar>
        <main className="flex-1 overflow-auto">
          <div className="mx-auto w-full max-w-[1200px] animate-in-page p-6">{children ?? <Outlet />}</div>
        </main>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
