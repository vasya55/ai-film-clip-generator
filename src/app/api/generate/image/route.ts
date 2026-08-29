import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { imageQueue } from "@/lib/queue";
import { getCurrentUser } from "@/lib/auth";

const bodySchema = z.object({
  prompt: z.string().min(3).max(2000),
  size: z.enum(["1024x1024", "1024x1792", "1792x1024"]).optional(),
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

  const IMAGE_COST = 1;
  if (user.credits < IMAGE_COST) {
    return NextResponse.json({ error: "Not enough credits" }, { status: 402 });
  }

  const { prompt, size } = parsed.data;

  const job = await prisma.$transaction(async (tx) => {
    const created = await tx.job.create({
      data: {
        userId: user.id,
        type: "IMAGE",
        prompt,
        costCredits: IMAGE_COST,
        options: size ? { size } : undefined,
      },
    });
    await tx.user.update({
      where: { id: user.id },
      data: { credits: { decrement: IMAGE_COST } },
    });
    return created;
  });

  await imageQueue.add("generate", { jobId: job.id, prompt, size });

  return NextResponse.json({ jobId: job.id, status: job.status }, { status: 202 });
}
