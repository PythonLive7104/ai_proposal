import { useMutation } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { getErrorMessage } from "@/services/api";
import { signup } from "@/services/auth";
import { useAuthStore } from "@/store/authStore";

function postAuthPath(state: unknown): string {
  const from =
    typeof state === "object" && state !== null && "from" in state
      ? (state as { from: unknown }).from
      : undefined;
  if (typeof from !== "string" || !from.startsWith("/") || from.startsWith("//")) return "/app";
  const base = (from.split("?")[0] ?? "").trim();
  if (["/", "/login", "/signup", "/forgot-password"].includes(base)) return "/app";
  if (base.startsWith("/reset-password")) return "/app";
  return from;
}

export function SignupPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setTokens = useAuthStore((s) => s.setTokens);
  const setUser = useAuthStore((s) => s.setUser);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const mut = useMutation({
    mutationFn: () => signup({ name, email, password }),
    onSuccess: (data) => {
      setTokens(data.access, data.refresh);
      setUser(data.user);
      navigate(postAuthPath(location.state));
    },
    onError: (e) => setErr(getErrorMessage(e, "Signup failed")),
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4 dark:bg-zinc-950">
      <Card className="w-full max-w-md p-8">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Create account</h1>
        <p className="mt-1 text-sm text-zinc-500">Start generating proposals in minutes</p>
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setErr(null);
            mut.mutate();
          }}
        >
          <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            hint="At least 8 characters"
          />
          {err && <p className="text-sm text-red-600">{err}</p>}
          <Button type="submit" className="w-full" disabled={mut.isPending}>
            {mut.isPending ? "Creating…" : "Create account"}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-zinc-600">
          Already have an account?{" "}
          <button
            type="button"
            className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            onClick={() => navigate("/login")}
          >
            Login
          </button>
        </p>
      </Card>
    </div>
  );
}
