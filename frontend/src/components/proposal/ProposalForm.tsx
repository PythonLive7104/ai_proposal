import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { useProposalDraftStore } from "@/store/proposalDraftStore";

const steps = ["Client info", "Project details", "Scope & pricing"];

export function ProposalForm({
  onGenerate,
  loading,
}: {
  onGenerate: () => void;
  loading: boolean;
}) {
  const step = useProposalDraftStore((s) => s.step);
  const setStep = useProposalDraftStore((s) => s.setStep);
  const draft = useProposalDraftStore((s) => s.draft);
  const patch = useProposalDraftStore((s) => s.patch);

  const canNext =
    step === 0
      ? draft.title.trim().length > 0 && draft.clientName.trim().length > 0
      : step === 1
        ? draft.projectDescription.trim().length > 0
        : draft.scope.trim().length > 0;

  return (
    <Card className="p-6">
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {steps.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(i)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              i === step
                ? "bg-indigo-600 text-white"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-300"
            }`}
          >
            {i + 1}. {label}
          </button>
        ))}
      </div>

      {step === 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Proposal title" value={draft.title} onChange={(e) => patch({ title: e.target.value })} />
          <Input label="Client name" value={draft.clientName} onChange={(e) => patch({ clientName: e.target.value })} />
        </div>
      )}

      {step === 1 && (
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium text-zinc-800 dark:text-zinc-200">Project description</span>
          <textarea
            value={draft.projectDescription}
            onChange={(e) => patch({ projectDescription: e.target.value })}
            rows={6}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </label>
      )}

      {step === 2 && (
        <div className="grid gap-4">
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">Scope</span>
            <textarea
              value={draft.scope}
              onChange={(e) => patch({ scope: e.target.value })}
              rows={4}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm">
            <span className="font-medium text-zinc-800 dark:text-zinc-200">Pricing</span>
            <textarea
              value={draft.pricing}
              onChange={(e) => patch({ pricing: e.target.value })}
              rows={3}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
            />
          </label>
          <Input label="Tone" value={draft.tone} onChange={(e) => patch({ tone: e.target.value })} />
        </div>
      )}

      <div className="mt-8 flex flex-wrap justify-end gap-2">
        {step > 0 && (
          <Button variant="secondary" onClick={() => setStep(step - 1)}>
            Back
          </Button>
        )}
        {step < steps.length - 1 && (
          <Button disabled={!canNext} onClick={() => setStep(step + 1)}>
            Continue
          </Button>
        )}
        {step === steps.length - 1 && (
          <Button disabled={!canNext || loading} onClick={onGenerate}>
            {loading ? "Generating…" : "Generate"}
          </Button>
        )}
      </div>
    </Card>
  );
}
