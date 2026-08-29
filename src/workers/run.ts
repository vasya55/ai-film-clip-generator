// Run with: npm run worker
// Deploy this as a separate long-running process/container from the
// Next.js web app (e.g. a second Railway/Render service or a k8s Deployment).
import "./image-worker";
import "./video-worker";

console.log("[workers] image + video workers listening for jobs...");
