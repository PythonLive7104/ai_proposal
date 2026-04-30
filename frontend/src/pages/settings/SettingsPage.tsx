import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { getErrorMessage } from "@/services/api";
import { changePassword, fetchMe, updateMe } from "@/services/auth";
import { useAuthStore } from "@/store/authStore";

import { normalizePlan, nextPlan, PLAN_BLURB, PLAN_FEATURES, PLAN_LABEL } from "./planCopy";

export function SettingsPage() {
  const qc = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  const { data } = useQuery({ queryKey: ["me"], queryFn: fetchMe });
  const [name, setName] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [curPw, setCurPw] = useState("");
  const [newPw, setNewPw] = useState("");

  useEffect(() => {
    if (data?.name) setName(data.name);
  }, [data?.name]);

  const profile = useMutation({
    mutationFn: () => updateMe({ name }),
    onSuccess: (u) => {
      setUser(u);
      qc.setQueryData(["me"], u);
      setMsg("Profile updated");
      setTimeout(() => setMsg(null), 2000);
    },
    onError: (e) => setMsg(getErrorMessage(e)),
  });

  const plan = normalizePlan(data?.plan);
  const upgrade = nextPlan(plan);
  const trimmedUpgradeUrl = data?.upgrade_url?.trim() ?? "";
  const upgradeHref = trimmedUpgradeUrl.length > 0 ? trimmedUpgradeUrl : "/#pricing";
  const upgradeIsExternal = /^https?:\/\//i.test(upgradeHref);

  const pass = useMutation({
    mutationFn: () => changePassword({ current_password: curPw, new_password: newPw }),
    onSuccess: () => {
      setCurPw("");
      setNewPw("");
      setMsg("Password updated");
      setTimeout(() => setMsg(null), 2000);
    },
    onError: (e) => setMsg(getErrorMessage(e)),
  });

  const upgradeBtnClass =
    "inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-transform duration-150 bg-indigo-600 text-white shadow-sm hover:bg-indigo-500 active:scale-[0.98] dark:bg-indigo-500 dark:hover:bg-indigo-400";

  return (
    <AppShell title="Settings">
      {msg && <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">{msg}</p>}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6 lg:col-span-2">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Plan & billing</h2>
              <p className="mt-1 text-sm text-zinc-500">Your subscription tier and upgrade options.</p>
              <p className="mt-4 inline-flex items-center gap-2 text-sm">
                <span className="rounded-full bg-zinc-100 px-3 py-1 font-medium text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100">
                  {PLAN_LABEL[plan]}
                </span>
                <span className="text-zinc-600 dark:text-zinc-400">{PLAN_BLURB[plan]}</span>
              </p>
              <ul className="mt-4 grid gap-2 text-sm text-zinc-600 sm:grid-cols-3 dark:text-zinc-400">
                {PLAN_FEATURES[plan].map((line) => (
                  <li key={line} className="flex gap-2">
                    <span className="text-indigo-600 dark:text-indigo-400" aria-hidden>
                      ✓
                    </span>
                    {line}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex shrink-0 flex-col gap-2 sm:items-end">
              {upgrade ? (
                <a
                  href={upgradeHref}
                  {...(upgradeIsExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={upgradeBtnClass}
                >
                  Upgrade to {PLAN_LABEL[upgrade]}
                </a>
              ) : (
                <a
                  href="/#pricing"
                  className="inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium ring-1 ring-zinc-200 transition-colors hover:bg-zinc-50 dark:ring-zinc-700 dark:hover:bg-zinc-800"
                >
                  View pricing
                </a>
              )}
              <p className="max-w-xs text-right text-xs text-zinc-500">
                {trimmedUpgradeUrl
                  ? "Opens your checkout or billing portal."
                  : "Using marketing pricing until a billing URL is set for this environment."}
              </p>
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Profile</h2>
          <p className="mt-1 text-sm text-zinc-500">How you appear across the app.</p>
          <div className="mt-4 space-y-4">
            <Input label="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="Email" value={data?.email ?? ""} disabled />
            <Button onClick={() => profile.mutate()} disabled={profile.isPending}>
              Save profile
            </Button>
          </div>
        </Card>
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Password</h2>
          <p className="mt-1 text-sm text-zinc-500">Update your login password.</p>
          <form
            className="mt-4 space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              pass.mutate();
            }}
          >
            <Input
              label="Current password"
              type="password"
              value={curPw}
              onChange={(e) => setCurPw(e.target.value)}
              required
            />
            <Input
              label="New password"
              type="password"
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              required
            />
            <Button type="submit" variant="secondary" disabled={pass.isPending}>
              Change password
            </Button>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
