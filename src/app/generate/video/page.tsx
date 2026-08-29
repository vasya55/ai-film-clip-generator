import { GeneratorPanel } from "@/components/GeneratorPanel";

export default function VideoGeneratePage() {
  return (
    <div>
      <p className="mb-1 font-mono text-xs uppercase tracking-widest text-phosphor">video</p>
      <h1 className="mb-6 font-display text-2xl font-bold">Generate a video</h1>
      <GeneratorPanel
        mediaType="video"
        accentClass="bg-phosphor"
        placeholder="Drone shot flying over a foggy pine forest at sunrise..."
      />
    </div>
  );
}
