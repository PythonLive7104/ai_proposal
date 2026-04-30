import { useMutation } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";

import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { getErrorMessage } from "@/services/api";
import { fetchMe, login } from "@/services/auth";
import { useAuthStore } from "@/store/authStore";
import { useState } from "react";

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

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setTokens = useAuthStore((s) => s.setTokens);
  const setUser = useAuthStore((s) => s.setUser);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const mut = useMutation({
    mutationFn: () => login({ email, password }),
    onSuccess: async (data) => {
      setTokens(data.access, data.refresh);
      const me = await fetchMe();
      setUser(me);
      navigate(postAuthPath(location.state));
    },
    onError: (e) => setErr(getErrorMessage(e, "Login failed")),
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4 dark:bg-zinc-950">
      <Card className="w-full max-w-md p-8">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Welcome back</h1>
        <p className="mt-1 text-sm text-zinc-500">Sign in to continue</p>
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setErr(null);
            mut.mutate();
          }}
        >
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {err && <p className="text-sm text-red-600">{err}</p>}
          <Button type="submit" className="w-full" disabled={mut.isPending}>
            {mut.isPending ? "Signing in…" : "Login"}
          </Button>
        </form>
        <div className="mt-4 flex justify-between text-sm">
          <button
            type="button"
            className="text-indigo-600 hover:underline dark:text-indigo-400"
            onClick={() => navigate("/forgot-password")}
          >
            Forgot password
          </button>
          <button
            type="button"
            className="text-zinc-600 hover:underline dark:text-zinc-400"
            onClick={() => navigate("/signup")}
          >
            Create account
          </button>
        </div>
      </Card>
    </div>
  );
}
