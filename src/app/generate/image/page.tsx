import { GeneratorPanel } from "@/components/GeneratorPanel";

export default function ImageGeneratePage() {
  return (
    <div>
      <p className="mb-1 font-mono text-xs uppercase tracking-widest text-signal">image</p>
      <h1 className="mb-6 font-display text-2xl font-bold">Generate an image</h1>
      <GeneratorPanel
        mediaType="image"
        accentClass="bg-signal"
        placeholder="A lighthouse on a cliff at dawn, painted in watercolor..."
      />
    </div>
  );
}
