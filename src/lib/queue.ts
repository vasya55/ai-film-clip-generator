import { Queue } from "bullmq";
import { redisConnection } from "./redis";

// One queue per media type keeps concurrency/rate-limit tuning independent
// (video generation is far slower and more expensive than image generation).
export const imageQueue = new Queue("image-generation", {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 3,
    backoff: { type: "exponential", delay: 5000 },
    removeOnComplete: 500,
    removeOnFail: 500,
  },
});

export const videoQueue = new Queue("video-generation", {
  connection: redisConnection,
  defaultJobOptions: {
    attempts: 2,
    backoff: { type: "exponential", delay: 10000 },
    removeOnComplete: 500,
    removeOnFail: 500,
  },
});

export type ImageJobPayload = {
  jobId: string; // our internal Job.id (Prisma)
  prompt: string;
  size?: "1024x1024" | "1024x1792" | "1792x1024";
};

export type VideoJobPayload = {
  jobId: string;
  prompt: string;
  duration?: number; // seconds
  ratio?: "16:9" | "9:16" | "1:1";
  imageUrl?: string; // optional image-to-video seed
};
