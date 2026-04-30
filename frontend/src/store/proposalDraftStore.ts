import { create } from "zustand";
import { persist } from "zustand/middleware";

export type DraftForm = {
  title: string;
  clientName: string;
  projectDescription: string;
  scope: string;
  pricing: string;
  tone: string;
};

const initial: DraftForm = {
  title: "",
  clientName: "",
  projectDescription: "",
  scope: "",
  pricing: "",
  tone: "professional",
};

type DraftState = {
  step: number;
  draft: DraftForm;
  setStep: (n: number) => void;
  patch: (p: Partial<DraftForm>) => void;
  reset: () => void;
};

export const useProposalDraftStore = create<DraftState>()(
  persist(
    (set) => ({
      step: 0,
      draft: initial,
      setStep: (n) => set({ step: n }),
      patch: (p) => set((s) => ({ draft: { ...s.draft, ...p } })),
      reset: () => set({ step: 0, draft: initial }),
    }),
    { name: "proposal.draft" },
  ),
);
