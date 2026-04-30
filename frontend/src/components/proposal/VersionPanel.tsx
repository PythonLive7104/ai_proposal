import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getErrorMessage } from "@/services/api";
import { listVersions, restoreVersion, saveVersion, type ProposalVersion } from "@/services/proposals";

export function VersionPanel({
  proposalId,
  currentContent,
  onRestored,
}: {
  proposalId: string;
  currentContent: string;
  onRestored: (html: string) => void;
}) {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["versions", proposalId],
    queryFn: () => listVersions(proposalId),
  });

  const snapshot = useMutation({
    mutationFn: () => saveVersion(proposalId, currentContent),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["versions", proposalId] }),
  });

  const restore = useMutation({
    mutationFn: (v: ProposalVersion) => restoreVersion(proposalId, v.id),
    onSuccess: (p) => {
      onRestored(p.content);
      qc.invalidateQueries({ queryKey: ["proposal", proposalId] });
      qc.invalidateQueries({ queryKey: ["versions", proposalId] });
    },
  });

  return (
    <Card className="flex h-full flex-col p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Versions</h2>
        <Button
          variant="secondary"
          className="!px-2.5 !py-1.5 text-xs"
          onClick={() => snapshot.mutate()}
          disabled={snapshot.isPending}
        >
          Snapshot
        </Button>
      </div>
      {snapshot.isError && (
        <p className="mb-2 text-xs text-red-600">{getErrorMessage(snapshot.error)}</p>
      )}
      <div className="flex-1 space-y-2 overflow-auto">
        {isLoading && <p className="text-xs text-zinc-500">Loading…</p>}
        {data?.length === 0 && <p className="text-xs text-zinc-500">No snapshots yet.</p>}
        {data?.map((v) => (
          <div
            key={v.id}
            className="flex items-center justify-between gap-2 rounded-lg border border-zinc-100 px-2 py-2 text-xs dark:border-zinc-800"
          >
            <span className="truncate text-zinc-600 dark:text-zinc-400">
              {new Date(v.created_at).toLocaleString()}
            </span>
            <Button
              variant="ghost"
              className="!px-2 !py-1 text-xs"
              onClick={() => restore.mutate(v)}
              disabled={restore.isPending}
            >
              Restore
            </Button>
          </div>
        ))}
      </div>
    </Card>
  );
}
