import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";

import { Card } from "@/components/ui/Card";
import { fetchPublicShare } from "@/services/proposals";

export function SharePage() {
  const { publicId } = useParams<{ publicId: string }>();
  const id = publicId ?? "";
  const { data, isLoading, error } = useQuery({
    queryKey: ["share", id],
    queryFn: () => fetchPublicShare(id),
    enabled: Boolean(id),
  });

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/80">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center px-6">
          <Link
            to="/"
            className="text-sm font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400"
          >
            Proposa.ai
          </Link>
          <span className="ml-2 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium uppercase text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
            Shared view
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-[1200px] p-6">
        {isLoading && <p className="text-sm text-zinc-500">Loading…</p>}
        {error && <p className="text-sm text-red-600">This share link is invalid or expired.</p>}
        {data && (
          <Card className="p-8">
            <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">{data.title}</h1>
            <p className="mt-1 text-sm text-zinc-500">
              {data.client_name && <span>For {data.client_name}</span>}
              <span className="mx-2">·</span>
              <span>Updated {new Date(data.updated_at).toLocaleString()}</span>
            </p>
            <div
              className="mt-8 text-sm leading-relaxed text-zinc-800 dark:text-zinc-200 [&_h2]:mt-6 [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:mt-4 [&_h3]:text-base [&_h3]:font-semibold [&_p]:my-3 [&_li]:my-1"
              // eslint-disable-next-line react/no-danger
              dangerouslySetInnerHTML={{ __html: data.content }}
            />
          </Card>
        )}
      </main>
    </div>
  );
}
