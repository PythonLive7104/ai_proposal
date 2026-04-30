import { api } from "./api";

export type ProposalStatus = "draft" | "generated";

export type ProposalListItem = {
  id: string;
  title: string;
  client_name: string;
  status: ProposalStatus;
  public_id: string;
  created_at: string;
  updated_at: string;
};

export type ProposalDetail = ProposalListItem & {
  content: string;
  project_description: string;
  scope_text: string;
  pricing_text: string;
  tone: string;
};

export type ProposalVersion = {
  id: string;
  content: string;
  created_at: string;
};

export async function listProposals(params?: { status?: string; search?: string }) {
  const { data } = await api.get<ProposalListItem[]>("/api/proposals", { params });
  return data;
}

export async function createProposal(body: Partial<ProposalDetail> & { title: string }) {
  const { data } = await api.post<ProposalListItem>("/api/proposals", body);
  return data;
}

export async function getProposal(id: string) {
  const { data } = await api.get<ProposalDetail>(`/api/proposals/${id}`);
  return data;
}

export async function updateProposal(id: string, body: Partial<ProposalDetail>) {
  const { data } = await api.put<ProposalDetail>(`/api/proposals/${id}`, body);
  return data;
}

export async function deleteProposal(id: string) {
  await api.delete(`/api/proposals/${id}`);
}

export async function listVersions(proposalId: string) {
  const { data } = await api.get<ProposalVersion[]>(`/api/proposals/${proposalId}/versions`);
  return data;
}

export async function saveVersion(proposalId: string, content: string) {
  const { data } = await api.post<ProposalVersion>(`/api/proposals/${proposalId}/versions`, {
    content,
  });
  return data;
}

export async function restoreVersion(proposalId: string, versionId: string) {
  const { data } = await api.post<ProposalDetail>(
    `/api/proposals/${proposalId}/versions/${versionId}/restore`,
    {},
  );
  return data;
}

export async function generateAi(body: {
  client_name?: string;
  project_description?: string;
  scope?: string;
  pricing?: string;
  tone?: string;
}) {
  const { data } = await api.post<{ content: string }>("/api/ai/generate", body);
  return data;
}

export async function fetchPublicShare(publicId: string) {
  const { data } = await api.get<Pick<ProposalDetail, "title" | "client_name" | "content" | "updated_at">>(
    `/api/share/${publicId}`,
  );
  return data;
}

export async function downloadProposalPdf(proposalId: string, filename: string) {
  const res = await api.get<Blob>(`/api/proposals/${proposalId}/export/pdf`, {
    responseType: "blob",
  });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename.endsWith(".pdf") ? filename : `${filename}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
}
