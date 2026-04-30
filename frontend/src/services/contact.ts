import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE ?? "";

export type ContactPayload = { name: string; email: string; message: string };

export async function submitContact(payload: ContactPayload) {
  const { data } = await axios.post<{ detail: string }>(`${baseURL}/api/contact`, payload, {
    headers: { "Content-Type": "application/json" },
  });
  return data;
}
