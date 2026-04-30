import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import { ProposalForm } from "@/components/proposal/ProposalForm";
import { getErrorMessage } from "@/services/api";
import { createProposal, generateAi } from "@/services/proposals";
import { useProposalDraftStore } from "@/store/proposalDraftStore";

export function NewProposalPage() {
  const navigate = useNavigate();
  const resetDraft = useProposalDraftStore((s) => s.reset);
  const draft = useProposalDraftStore((s) => s.draft);
  const [err, setErr] = useState<string | null>(null);

  const mut = useMutation({
    mutationFn: async () => {
      const gen = await generateAi({
        client_name: draft.clientName,
        project_description: draft.projectDescription,
        scope: draft.scope,
        pricing: draft.pricing,
        tone: draft.tone,
      });
      const created = await createProposal({
        title: draft.title,
        client_name: draft.clientName,
        content: gen.content,
        status: "generated",
        project_description: draft.projectDescription,
        scope_text: draft.scope,
        pricing_text: draft.pricing,
        tone: draft.tone,
      });
      return created;
    },
    onSuccess: (p) => {
      resetDraft();
      navigate(`/app/proposals/${p.id}`);
    },
    onError: (e) => setErr(getErrorMessage(e, "Could not generate proposal")),
  });

  return (
    <AppShell title="New proposal">
      {err && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-200">
          {err}
        </div>
      )}
      <ProposalForm onGenerate={() => mut.mutate()} loading={mut.isPending} />
    </AppShell>
  );
}
