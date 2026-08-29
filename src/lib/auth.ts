import { prisma } from "./prisma";

/**
 * Placeholder auth. Replace with real session lookup, e.g.:
 *   import { auth } from "@clerk/nextjs";
 *   const { userId } = auth();
 * For now this resolves (and lazily creates) a single dev user so the
 * rest of the app has a real, working userId to attach jobs/credits to.
 */
export async function getCurrentUser() {
  const email = process.env.DEV_USER_EMAIL ?? "dev@example.com";
  return prisma.user.upsert({
    where: { email },
    update: {},
    create: { email },
  });
}
