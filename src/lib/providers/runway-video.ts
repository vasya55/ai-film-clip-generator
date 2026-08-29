/**
 * Thin adapter over the Runway ML Gen-3 API. Video generation is
 * long-running (30s-several minutes), so Runway's API is async:
 * we submit a task and get back a task id, then poll (or receive a
 * webhook) until it reaches a terminal state.
 *
 * Docs: https://docs.dev.runwayml.com/
 * Swap this file out for Luma AI / Kling / Pika without touching
 * the rest of the app - that's the point of the adapter boundary.
 */

const BASE_URL = process.env.RUNWAY_API_BASE ?? "https://api.dev.runwayml.com/v1";

type SubmitParams = {
  prompt: string;
  ratio?: "16:9" | "9:16" | "1:1";
  duration?: number;
  imageUrl?: string; // optional first-frame image for image-to-video
};

export async function submitVideoTask(params: SubmitParams): Promise<{ taskId: string }> {
  const res = await fetch(`${BASE_URL}/image_to_video`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RUNWAY_API_KEY}`,
      "Content-Type": "application/json",
      "X-Runway-Version": "2024-11-06",
    },
    body: JSON.stringify({
      promptText: params.prompt,
      ratio: params.ratio ?? "16:9",
      duration: params.duration ?? 5,
      // Runway's image_to_video endpoint requires a seed frame; if the
      // user didn't supply one, generate a still first via the image
      // provider in the worker and pass its URL in here.
      promptImage: params.imageUrl,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Runway submit failed (${res.status}): ${body}`);
  }

  const data = await res.json();
  return { taskId: data.id };
}

export type VideoTaskStatus = {
  status: "PENDING" | "RUNNING" | "SUCCEEDED" | "FAILED";
  outputUrl?: string;
  failureReason?: string;
};

export async function pollVideoTask(taskId: string): Promise<VideoTaskStatus> {
  const res = await fetch(`${BASE_URL}/tasks/${taskId}`, {
    headers: {
      Authorization: `Bearer ${process.env.RUNWAY_API_KEY}`,
      "X-Runway-Version": "2024-11-06",
    },
  });

  if (!res.ok) {
    throw new Error(`Runway status check failed (${res.status})`);
  }

  const data = await res.json();
  return {
    status: data.status,
    outputUrl: data.output?.[0],
    failureReason: data.failure,
  };
}
