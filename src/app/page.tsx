import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex h-full min-h-[80vh] flex-col items-start justify-center">
      <p className="mb-3 font-mono text-xs uppercase tracking-widest text-inkMuted">
        prompt in / media out
      </p>
      <h1 className="max-w-xl font-display text-4xl font-bold leading-tight md:text-5xl">
        Describe it once.
        <br />
        Get an image or a video.
      </h1>
      <div className="mt-8 flex gap-3">
        <Link
          href="/generate/image"
          className="rounded-md bg-signal px-5 py-2.5 font-medium text-canvas transition-opacity hover:opacity-90"
        >
          Generate an image
        </Link>
        <Link
          href="/generate/video"
          className="rounded-md border border-border px-5 py-2.5 font-medium text-ink transition-colors hover:border-phosphor"
        >
          Generate a video
        </Link>
      </div>
    </div>
  );
}
