import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { getErrorMessage } from "@/services/api";
import { forgotPassword } from "@/services/auth";

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const mut = useMutation({
    mutationFn: () => forgotPassword(email),
    onSuccess: () =>
      setMsg("If an account exists for that email, we sent instructions to your inbox."),
    onError: (e) => setMsg(getErrorMessage(e)),
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 p-4 dark:bg-zinc-950">
      <Card className="w-full max-w-md p-8">
        <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Forgot password</h1>
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setMsg(null);
            mut.mutate();
          }}
        >
          <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          {msg && <p className="text-sm text-zinc-600 dark:text-zinc-400">{msg}</p>}
          <Button type="submit" className="w-full" disabled={mut.isPending}>
            Send reset link
          </Button>
        </form>
        <button
          type="button"
          className="mt-4 text-sm text-indigo-600 hover:underline dark:text-indigo-400"
          onClick={() => navigate("/login")}
        >
          Back to login
        </button>
      </Card>
    </div>
  );
}
