import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: process.env.S3_REGION ?? "auto",
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY ?? "",
  },
});

/**
 * Downloads a remote file (from the AI provider's temporary URL) and
 * re-uploads it into our own bucket so we own the asset permanently -
 * provider URLs typically expire after a short window.
 */
export async function persistRemoteAsset(
  remoteUrl: string,
  key: string,
  contentType: string
): Promise<string> {
  const res = await fetch(remoteUrl);
  if (!res.ok) {
    throw new Error(`Failed to download asset from provider: ${res.status}`);
  }
  const buffer = Buffer.from(await res.arrayBuffer());

  await s3.send(
    new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    })
  );

  return `${process.env.S3_PUBLIC_BASE_URL}/${key}`;
}
