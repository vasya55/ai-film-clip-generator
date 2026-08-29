import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const user = await getCurrentUser();
  const jobs = await prisma.job.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold">History</h1>

      {jobs.length === 0 && (
        <p className="text-inkMuted">Nothing generated yet — go make something.</p>
      )}

      <div className="divide-y divide-border rounded-lg border border-border bg-surface">
        {jobs.map((job) => (
          <div key={job.id} className="flex items-center gap-4 px-4 py-3">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                job.type === "IMAGE" ? "bg-signal" : "bg-phosphor"
              }`}
            />
            <p className="flex-1 truncate text-sm">{job.prompt}</p>
            <span className="font-mono text-[10px] uppercase tracking-wider text-inkMuted">
              {job.status.toLowerCase()}
            </span>
            <span className="font-mono text-[10px] text-inkMuted">
              {job.createdAt.toLocaleDateString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
