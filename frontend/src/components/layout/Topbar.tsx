import type { ReactNode } from "react";

type TopbarProps = {
  title: string;
  children?: ReactNode;
  onOpenPalette?: () => void;
};

export function Topbar({ title, children, onOpenPalette }: TopbarProps) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-zinc-200/80 bg-white/70 px-6 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/70">
      <div className="flex min-w-0 items-center gap-3">
        <h1 className="truncate text-base font-semibold text-zinc-900 dark:text-zinc-50">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        {children}
        <button
          type="button"
          onClick={onOpenPalette}
          className="hidden rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 shadow-sm sm:inline-flex dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
        >
          ⌘K
        </button>
      </div>
    </header>
  );
}
