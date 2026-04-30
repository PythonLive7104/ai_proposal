import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { AppShell } from "@/components/layout/AppShell";
import { VersionPanel } from "@/components/proposal/VersionPanel";
import { Button } from "@/components/ui/Button";
import { getErrorMessage } from "@/services/api";
import {
  downloadProposalPdf,
  generateAi,
  getProposal,
  updateProposal,
  type ProposalDetail,
} from "@/services/proposals";

const ProposalEditor = lazy(() =>
  import("@/components/proposal/ProposalEditor").then((m) => ({ default: m.ProposalEditor })),
);

function useDebouncedSave(onSave: (html: string) => void, ms: number) {
  const t = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onSaveRef = useRef(onSave);
  onSaveRef.current = onSave;

  const cancel = useCallback(() => {
    if (t.current != null) {
      clearTimeout(t.current);
      t.current = null;
    }
  }, []);

  const schedule = useCallback(
    (html: string) => {
      cancel();
      t.current = setTimeout(() => {
        t.current = null;
        onSaveRef.current(html);
      }, ms);
    },
    [ms, cancel],
  );

  useEffect(() => () => cancel(), [cancel]);

  return { schedule, cancel };
}

export function ProposalEditorPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const proposalId = id ?? "";

  const { data, isLoading, error } = useQuery({
    queryKey: ["proposal", proposalId],
    queryFn: () => getProposal(proposalId),
    enabled: Boolean(proposalId),
  });

  const [local, setLocal] = useState<ProposalDetail | null>(null);
  const [saveHint, setSaveHint] = useState<string | null>(null);
  const [regenerateError, setRegenerateError] = useState<string | null>(null);

  useEffect(() => {
    if (data) setLocal(data);
  }, [data]);

  const save = useMutation({
    mutationFn: (body: Partial<ProposalDetail>) => updateProposal(proposalId, body),
    onSuccess: (p) => {
      setLocal(p);
      qc.setQueryData(["proposal", proposalId], p);
      qc.invalidateQueries({ queryKey: ["proposals"] });
      setSaveHint("Saved");
      setTimeout(() => setSaveHint(null), 2000);
    },
    onError: (e) => setSaveHint(getErrorMessage(e)),
  });

  const { schedule: debouncedSaveContent, cancel: cancelDebouncedSave } = useDebouncedSave((html: string) => {
    save.mutate({ content: html });
  }, 900);

  const regenerate = useMutation({
    mutationFn: async (l: ProposalDetail) => {
      const gen = await generateAi({
        client_name: l.client_name,
        project_description: l.project_description,
        scope: l.scope_text,
        pricing: l.pricing_text,
        tone: l.tone,
      });
      const body = gen.content ?? "";
      if (!body.trim()) throw new Error("Model returned empty content.");
      return updateProposal(proposalId, { content: body });
    },
    onMutate: () => {
      cancelDebouncedSave();
      setRegenerateError(null);
    },
    onSuccess: (p) => {
      setLocal(p);
      qc.setQueryData(["proposal", proposalId], p);
      setSaveHint("Regenerated");
      setTimeout(() => setSaveHint(null), 2000);
    },
    onError: (e) => {
      const msg = getErrorMessage(e, "Regeneration failed");
      setRegenerateError(msg);
      setSaveHint(msg);
      setTimeout(() => setSaveHint(null), 5000);
    },
  });

  const onShare = () => {
    if (!local) return;
    const url = `${window.location.origin}/share/${local.public_id}`;
    void navigator.clipboard.writeText(url);
    setSaveHint("Share link copied");
    setTimeout(() => setSaveHint(null), 2000);
  };

  if (!proposalId) return null;

  if (isLoading || !local) {
    return (
      <AppShell title="Proposal">
        <p className="text-sm text-zinc-500">{error ? "Could not load proposal." : "Loading…"}</p>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={local.title}
      actions={
        <>
          {saveHint && <span className="text-xs text-zinc-500 max-sm:hidden">{saveHint}</span>}
          <Button
            variant="secondary"
            className="!py-1.5 text-xs"
            onClick={() => {
              cancelDebouncedSave();
              save.mutate({ content: local.content });
            }}
            disabled={save.isPending}
          >
            Save
          </Button>
          <Button
            variant="secondary"
            className="!py-1.5 text-xs"
            onClick={() => downloadProposalPdf(proposalId, local.title)}
          >
            Export PDF
          </Button>
          <Button variant="secondary" className="!py-1.5 text-xs" onClick={onShare}>
            Share
          </Button>
        </>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <div>
          <Suspense
            fallback={
              <div className="rounded-xl border border-zinc-200 bg-white p-6 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-950">
                Loading editor…
              </div>
            }
          >
            <ProposalEditor
              content={local.content}
              onChange={(html) => {
                setLocal((s) => (s ? { ...s, content: html } : s));
                debouncedSaveContent(html);
              }}
            />
          </Suspense>
          <div className="mt-4">
            <Button variant="ghost" className="text-xs text-zinc-600" onClick={() => navigate("/app")}>
              ← Back to dashboard
            </Button>
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900/40">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">AI</h2>
            <p className="mt-1 text-xs text-zinc-500">Regenerate using stored client, scope, and pricing fields.</p>
            <Button
              className="mt-3 w-full"
              variant="secondary"
              onClick={() => local && regenerate.mutate(local)}
              disabled={regenerate.isPending}
            >
              {regenerate.isPending ? "Regenerating…" : "Regenerate"}
            </Button>
            {regenerateError && (
              <p className="mt-2 text-xs text-red-600 dark:text-red-400">{regenerateError}</p>
            )}
          </div>
          <VersionPanel
            proposalId={proposalId}
            currentContent={local.content}
            onRestored={(html) => {
              cancelDebouncedSave();
              setLocal((s) => (s ? { ...s, content: html } : s));
              save.mutate({ content: html });
            }}
          />
        </div>
      </div>
    </AppShell>
  );
}
