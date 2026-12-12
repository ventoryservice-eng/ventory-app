import type { IncomingMessage, ServerResponse } from "http";
import { createApiApp } from "../server/apiApp.js";

const app = createApiApp();

export default function handler(
  req: IncomingMessage & { url?: string },
  res: ServerResponse
) {
  if (req.url) {
    const parsed = new URL(req.url, "http://localhost");
    const rewrittenPath = parsed.searchParams.get("__vercel_path");
    if (rewrittenPath !== null) {
      parsed.searchParams.delete("__vercel_path");
      const query = parsed.searchParams.toString();
      req.url = `/api/${rewrittenPath}${query ? `?${query}` : ""}`;
    }
  }
  return app(req as unknown as Parameters<typeof app>[0], res as unknown as Parameters<typeof app>[1]);
}
