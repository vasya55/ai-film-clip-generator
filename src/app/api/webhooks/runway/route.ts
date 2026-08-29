import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { persistRemoteAsset } from "@/lib/storage";

/**
 * Configure this URL in your Runway dashboard as the task webhook target:
 * {PUBLIC_WEBHOOK_BASE_URL}/api/webhooks/runway
 *
 * The video worker already polls as a fallback, so this webhook is an
 * optimization (faster UI updates) rather than a hard dependency.
 */
export async function POST(req: NextRequest) {
  const payload = await req.json();
  const { id: taskId, status, output } = payload;

  const job = await prisma.job.findFirst({ where: { providerJobId: taskId } });
  if (!job) {
    // Not one of ours, or already processed - ack anyway so Runway stops retrying.
    return NextResponse.json({ ok: true });
  }

  if (status === "SUCCEEDED" && output?.[0]) {
    const finalUrl = await persistRemoteAsset(output[0], `videos/${job.id}.mp4`, "video/mp4");
    await prisma.job.update({
      where: { id: job.id },
      data: { status: "COMPLETED", resultUrl: finalUrl },
    });
  } else if (status === "FAILED") {
    await prisma.job.update({
      where: { id: job.id },
      data: { status: "FAILED", errorMessage: "Provider reported failure" },
    });
  }

  return NextResponse.json({ ok: true });
}
