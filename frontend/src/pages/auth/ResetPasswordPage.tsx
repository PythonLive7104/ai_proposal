import { useMutation } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { getErrorMessage } from "@/services/api";
import { resetPassword } from "@/services/auth";

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const uid = params.get("uid") ?? "";
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const mut = useMutation({
    mutationFn: () => resetPassword({ uid, token, password }),
    onSuccess: () => navigate("/login"),
    onError: (e) => setErr(getErrorMessage(e)),
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4 dark:bg-zinc-950">
      <Card className="w-full max-w-md p-8">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Reset password</h1>
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setErr(null);
            if (password !== password2) {
              setErr("Passwords do not match.");
              return;
            }
            if (!uid || !token) {
              setErr("Invalid reset link.");
              return;
            }
            mut.mutate();
          }}
        >
          <Input
            label="New password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Input
            label="Confirm password"
            type="password"
            value={password2}
            onChange={(e) => setPassword2(e.target.value)}
            required
          />
          {err && <p className="text-sm text-red-600">{err}</p>}
          <Button type="submit" className="w-full" disabled={mut.isPending}>
            Update password
          </Button>
        </form>
      </Card>
    </div>
  );
}
