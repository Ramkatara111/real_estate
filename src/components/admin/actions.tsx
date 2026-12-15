"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export function SubmitSelect({
  action,
  name,
  value,
  options,
  label,
  hidden,
  className = "",
}: {
  action: (formData: FormData) => void | Promise<void>;
  name: string;
  value: string;
  options: { value: string; label: string }[];
  label: string;
  hidden?: Record<string, string>;
  className?: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <select
      name={name}
      defaultValue={value}
      aria-label={label}
      disabled={pending}
      onChange={(event) => {
        const formData = new FormData();
        formData.set(name, event.target.value);
        for (const [key, hiddenValue] of Object.entries(hidden ?? {})) {
          formData.set(key, hiddenValue);
        }
        startTransition(async () => {
          await action(formData);
          toast.success(`${label} updated.`);
        });
      }}
      className={`h-10 rounded-lg border border-border bg-white px-2 text-sm text-navy outline-none focus:border-navy/40 disabled:opacity-60 ${className}`}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function SubmitButton({
  action,
  name,
  value,
  children,
  confirm,
  variant = "ghost",
  className = "",
}: {
  action: (formData: FormData) => void | Promise<void>;
  name: string;
  value: string;
  children: React.ReactNode;
  confirm?: string;
  variant?: "ghost" | "danger" | "primary";
  className?: string;
}) {
  const [pending, startTransition] = useTransition();

  const styles =
    variant === "danger"
      ? "border border-destructive/30 text-destructive hover:bg-destructive/10"
      : variant === "primary"
        ? "bg-navy text-white hover:bg-navy-soft"
        : "border border-border text-navy hover:border-navy/40";

  return (
    <form
      action={(formData) => {
        if (confirm && !window.confirm(confirm)) return;
        startTransition(async () => {
          await action(formData);
          toast.success("Done.");
        });
      }}
      className="inline"
    >
      <input type="hidden" name={name} value={value} />
      <button
        type="submit"
        disabled={pending}
        className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors disabled:opacity-60 ${styles} ${className}`}
      >
        {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : null}
        {children}
      </button>
    </form>
  );
}
