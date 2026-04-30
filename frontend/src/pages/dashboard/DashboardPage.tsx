import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useDeferredValue, useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { listProposals, type ProposalStatus } from "@/services/proposals";

export function DashboardPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [status, setStatus] = useState<"" | ProposalStatus>("");
  const { data, isLoading } = useQuery({
    queryKey: ["proposals", { search: deferredSearch, status }],
    queryFn: () =>
      listProposals({ search: deferredSearch.trim() || undefined, status: status || undefined }),
  });

  return (
    <AppShell title="Dashboard">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-sm font-medium text-zinc-500">Overview</h2>
          <p className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Your proposals</p>
        </div>
        <Button onClick={() => navigate("/app/new")}>New proposal</Button>
      </div>
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="min-w-[200px] flex-1">
          <Input label="Search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Title or client" />
        </div>
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-zinc-800 dark:text-zinc-200">Status</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProposalStatus | "")}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          >
            <option value="">All</option>
            <option value="draft">Draft</option>
            <option value="generated">Generated</option>
          </select>
        </label>
      </div>
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50/80 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {isLoading && (
                <tr>
                  <td className="px-4 py-6 text-zinc-500" colSpan={4}>
                    Loading…
                  </td>
                </tr>
              )}
              {!isLoading &&
                data?.map((p) => (
                  <tr
                    key={p.id}
                    className="cursor-pointer hover:bg-zinc-50/80 dark:hover:bg-zinc-900/50"
                    onClick={() => navigate(`/app/proposals/${p.id}`)}
                  >
                    <td className="px-4 py-3 font-medium text-zinc-900 dark:text-zinc-100">{p.title}</td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">{p.client_name || "—"}</td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium capitalize text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-500">{new Date(p.updated_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              {!isLoading && data?.length === 0 && (
                <tr>
                  <td className="px-4 py-8 text-center text-zinc-500" colSpan={4}>
                    No proposals yet. Create one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </AppShell>
  );
}
