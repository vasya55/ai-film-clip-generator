import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { videoQueue } from "@/lib/queue";
import { getCurrentUser } from "@/lib/auth";

const bodySchema = z.object({
  prompt: z.string().min(3).max(2000),
  duration: z.number().min(2).max(10).optional(),
  ratio: z.enum(["16:9", "9:16", "1:1"]).optional(),
  imageUrl: z.string().url().optional(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  // Video is far more expensive to generate than a still image.
  const VIDEO_COST = 10;
  if (user.credits < VIDEO_COST) {
    return NextResponse.json({ error: "Not enough credits" }, { status: 402 });
  }

  const { prompt, duration, ratio, imageUrl } = parsed.data;

  const job = await prisma.$transaction(async (tx) => {
    const created = await tx.job.create({
      data: {
        userId: user.id,
        type: "VIDEO",
        prompt,
        costCredits: VIDEO_COST,
        options: { duration, ratio, imageUrl },
      },
    });
    await tx.user.update({
      where: { id: user.id },
      data: { credits: { decrement: VIDEO_COST } },
    });
    return created;
  });

  await videoQueue.add("generate", { jobId: job.id, prompt, duration, ratio, imageUrl });

  return NextResponse.json({ jobId: job.id, status: job.status }, { status: 202 });
}
