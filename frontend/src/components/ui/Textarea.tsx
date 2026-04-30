import type { TextareaHTMLAttributes } from "react";

type Props = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  hint?: string;
  error?: string;
};

export function Textarea({ label, hint, error, id, className = "", ...rest }: Props) {
  const fieldId = id ?? rest.name;
  return (
    <label className="flex flex-col gap-1.5 text-sm" htmlFor={fieldId}>
      <span className="font-medium text-zinc-800 dark:text-zinc-200">{label}</span>
      <textarea
        id={fieldId}
        className={`min-h-[120px] rounded-lg border bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition-shadow placeholder:text-zinc-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 ${error ? "border-red-400" : "border-zinc-200"} ${className}`}
        {...rest}
      />
      {hint && !error && <span className="text-xs text-zinc-500">{hint}</span>}
      {error && <span className="text-xs text-red-600 dark:text-red-400">{error}</span>}
    </label>
  );
}
