import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({
  // Gunakan R2 incremental cache jika ingin mengaktifkan ISR cache di R2:
  // incrementalCache: r2IncrementalCache,
});
