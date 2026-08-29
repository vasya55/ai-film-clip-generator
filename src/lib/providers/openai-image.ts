import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export type GenerateImageResult = {
  remoteUrl: string;
  revisedPrompt?: string;
};

/**
 * Image generation is synchronous from the provider's point of view (it
 * blocks until the image is ready), but we still run it inside a queue job
 * so a burst of user requests doesn't hammer the API or block a web request.
 */
export async function generateImage(
  prompt: string,
  size: "1024x1024" | "1024x1792" | "1792x1024" = "1024x1024"
): Promise<GenerateImageResult> {
  const response = await client.images.generate({
    model: "dall-e-3",
    prompt,
    size,
    quality: "standard",
    n: 1,
  });

  const image = response.data[0];
  if (!image?.url) {
    throw new Error("Image provider returned no URL");
  }

  return { remoteUrl: image.url, revisedPrompt: image.revised_prompt };
}
