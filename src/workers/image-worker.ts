import { Worker } from "bullmq";
import { redisConnection } from "../lib/redis";
import { prisma } from "../lib/prisma";
import { generateImage } from "../lib/providers/openai-image";
import { persistRemoteAsset } from "../lib/storage";
import type { ImageJobPayload } from "../lib/queue";

export const imageWorker = new Worker<ImageJobPayload>(
  "image-generation",
  async (job) => {
    const { jobId, prompt, size } = job.data;

    await prisma.job.update({
      where: { id: jobId },
      data: { status: "PROCESSING" },
    });

    const { remoteUrl, revisedPrompt } = await generateImage(prompt, size);

    const finalUrl = await persistRemoteAsset(
      remoteUrl,
      `images/${jobId}.png`,
      "image/png"
    );

    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: "COMPLETED",
        resultUrl: finalUrl,
        thumbnailUrl: finalUrl,
        options: revisedPrompt ? { revisedPrompt } : undefined,
      },
    });
  },
  {
    connection: redisConnection,
    concurrency: 5, // OpenAI images tier limits - tune to your rate limit
  }
);

imageWorker.on("failed", async (job, err) => {
  if (!job) return;
  await prisma.job.update({
    where: { id: job.data.jobId },
    data: { status: "FAILED", errorMessage: err.message },
  });
});
