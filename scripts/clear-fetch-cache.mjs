// Cloudflare restores .next/cache between builds, so a deploy would otherwise bake in
// database rows from up to an hour ago. Drop only the saved fetch results before building.
import { rmSync } from "node:fs";

rmSync(".next/cache/fetch-cache", { recursive: true, force: true });
