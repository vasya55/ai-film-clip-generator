import { Worker } from "bullmq";
import { redisConnection } from "../lib/redis";
import { prisma } from "../lib/prisma";
import { submitVideoTask, pollVideoTask } from "../lib/providers/runway-video";
import { persistRemoteAsset } from "../lib/storage";
import type { VideoJobPayload } from "../lib/queue";

const POLL_INTERVAL_MS = 5000;
const MAX_POLL_MINUTES = 10;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const videoWorker = new Worker<VideoJobPayload>(
  "video-generation",
  async (job) => {
    const { jobId, prompt, duration, ratio, imageUrl } = job.data;

    await prisma.job.update({
      where: { id: jobId },
      data: { status: "PROCESSING" },
    });

    const { taskId } = await submitVideoTask({ prompt, duration, ratio, imageUrl });
    await prisma.job.update({
      where: { id: jobId },
      data: { providerJobId: taskId },
    });

    // Video generation providers are async; poll until terminal state.
    // In production, prefer a webhook (see /api/webhooks/runway) and only
    // use polling as a fallback in case the webhook is missed.
    const deadline = Date.now() + MAX_POLL_MINUTES * 60_000;
    while (Date.now() < deadline) {
      const status = await pollVideoTask(taskId);

      if (status.status === "SUCCEEDED" && status.outputUrl) {
        const finalUrl = await persistRemoteAsset(
          status.outputUrl,
          `videos/${jobId}.mp4`,
          "video/mp4"
        );
        await prisma.job.update({
          where: { id: jobId },
          data: { status: "COMPLETED", resultUrl: finalUrl },
        });
        return;
      }

      if (status.status === "FAILED") {
        throw new Error(status.failureReason ?? "Video generation failed");
      }

      await sleep(POLL_INTERVAL_MS);
    }

    throw new Error("Video generation timed out");
  },
  {
    connection: redisConnection,
    concurrency: 2, // video generation is expensive - keep concurrency low
    lockDuration: (MAX_POLL_MINUTES + 1) * 60_000, // job holds the lock while polling
  }
);

videoWorker.on("failed", async (job, err) => {
  if (!job) return;
  await prisma.job.update({
    where: { id: job.data.jobId },
    data: { status: "FAILED", errorMessage: err.message },
  });
});
