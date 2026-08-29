"use client";

import { useEffect, useRef, useState } from "react";

type Job = {
  id: string;
  type: "IMAGE" | "VIDEO";
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  prompt: string;
  resultUrl?: string | null;
  errorMessage?: string | null;
};

type Props = {
  mediaType: "image" | "video";
  accentClass: string; // e.g. "bg-signal" or "bg-phosphor"
  placeholder: string;
};

export function GeneratorPanel({ mediaType, accentClass, placeholder }: Props) {
  const [prompt, setPrompt] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const pollTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    return () => {
      Object.values(pollTimers.current).forEach(clearTimeout);
    };
  }, []);

  function pollJob(jobId: string) {
    const poll = async () => {
      const res = await fetch(`/api/jobs/${jobId}`);
      if (!res.ok) return;
      const job: Job = await res.json();
      setJobs((prev) => prev.map((j) => (j.id === jobId ? job : j)));

      if (job.status === "PENDING" || job.status === "PROCESSING") {
        pollTimers.current[jobId] = setTimeout(poll, 3000);
      }
    };
    poll();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!prompt.trim() || submitting) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/generate/${mediaType}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(err.error ?? "Generation failed to start");
        return;
      }

      const { jobId } = await res.json();
      setJobs((prev) => [
        { id: jobId, type: mediaType.toUpperCase() as Job["type"], status: "PENDING", prompt },
        ...prev,
      ]);
      setPrompt("");
      pollJob(jobId);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <form onSubmit={handleSubmit} className="mb-8">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={placeholder}
          rows={3}
          className="w-full resize-none rounded-lg border border-border bg-surface px-4 py-3 font-body text-ink placeholder:text-inkMuted focus:border-phosphor"
        />
        <button
          type="submit"
          disabled={submitting || !prompt.trim()}
          className={`mt-3 rounded-md px-5 py-2.5 font-medium text-canvas transition-opacity hover:opacity-90 disabled:opacity-40 ${accentClass}`}
        >
          {submitting ? "Starting..." : `Generate ${mediaType}`}
        </button>
      </form>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {jobs.map((job) => (
          <JobCard key={job.id} job={job} accentClass={accentClass} />
        ))}
      </div>
    </div>
  );
}

function JobCard({ job, accentClass }: { job: Job; accentClass: string }) {
  const isRendering = job.status === "PENDING" || job.status === "PROCESSING";

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-surface">
      <div className="relative aspect-square w-full bg-surfaceRaised">
        {isRendering && (
          <div className="absolute inset-0 overflow-hidden">
            <div
              className={`absolute inset-y-0 w-1/3 animate-scan opacity-60 ${accentClass}`}
              style={{ filter: "blur(20px)" }}
            />
          </div>
        )}

        {job.status === "COMPLETED" && job.resultUrl && job.type === "IMAGE" && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={job.resultUrl} alt={job.prompt} className="h-full w-full object-cover" />
        )}

        {job.status === "COMPLETED" && job.resultUrl && job.type === "VIDEO" && (
          <video src={job.resultUrl} controls className="h-full w-full object-cover" />
        )}

        {job.status === "FAILED" && (
          <div className="flex h-full items-center justify-center px-4 text-center text-sm text-danger">
            {job.errorMessage ?? "Generation failed"}
          </div>
        )}
      </div>
      <div className="px-3 py-2.5">
        <p className="line-clamp-2 text-xs text-inkMuted">{job.prompt}</p>
        <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-inkMuted">
          {job.status.toLowerCase()}
        </p>
      </div>
    </div>
  );
}
