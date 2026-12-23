// Makes smaller webp copies of the site photos in public/img and records them in lib/image-sizes.json,
// which lib/image-loader.ts reads. Runs before every build; only photos that are new or changed are redone.
// `node scripts/make-image-sizes.mjs --db` also covers photos uploaded through the admin (/api/site-images/<id>).
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import sharp from "sharp";

const WIDTHS = [160, 480, 828, 1080];
const SRC = "public/images";
const OUT = "public/img";
const MANIFEST = "lib/image-sizes.json";
const DB_PREFIX = "/api/site-images/";

const old = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, "utf8")) : {};
const next = {};
mkdirSync(OUT, { recursive: true });

async function add(src, buf) {
  const hash = createHash("sha1").update(buf).digest("hex").slice(0, 10);
  const known = old[src];
  if (known?.h === hash && known.w.every((w) => existsSync(join(OUT, `${hash}-${w}.webp`)))) {
    next[src] = known;
    return;
  }
  const upright = await sharp(buf).rotate().toBuffer({ resolveWithObject: true });
  const widths = [];
  for (const w of WIDTHS) {
    if (w >= upright.info.width) break;
    const out = await sharp(upright.data).resize({ width: w }).webp({ quality: 74 }).toBuffer();
    // A copy that saves little is not worth keeping.
    if (out.length > buf.length * 0.85) break;
    writeFileSync(join(OUT, `${hash}-${w}.webp`), out);
    widths.push(w);
  }
  if (widths.length) next[src] = { h: hash, w: widths };
}

async function inBatches(items, size, fn) {
  for (let i = 0; i < items.length; i += size) await Promise.all(items.slice(i, i + size).map(fn));
}

const files = readdirSync(SRC, { recursive: true, withFileTypes: true })
  .filter((f) => f.isFile() && /\.(jpe?g|png|webp)$/i.test(f.name))
  .map((f) => join(f.parentPath, f.name));
await inBatches(files, 4, (f) => add("/images/" + relative(SRC, f).split(sep).join("/"), readFileSync(f)));

if (process.argv.includes("--db")) {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const headers = { apikey: key, Authorization: `Bearer ${key}` };
  const ids = new Set();
  for (const table of ["guide_articles", "products", "villas", "golf_courses", "tours", "transport_options"]) {
    const text = await (await fetch(`${base}/rest/v1/${table}?select=*`, { headers })).text();
    for (const m of text.matchAll(/\/api\/site-images\/([0-9a-f-]{36})/g)) ids.add(m[1]);
  }
  await inBatches([...ids], 4, async (id) => {
    const rows = await (await fetch(`${base}/rest/v1/site_images?select=data&id=eq.${id}`, { headers })).json();
    if (rows[0]) await add(DB_PREFIX + id, Buffer.from(rows[0].data, "base64"));
  });
} else {
  // Uploaded photos never change under the same id, so keep what was made earlier.
  for (const [src, v] of Object.entries(old)) if (src.startsWith(DB_PREFIX)) next[src] = v;
}

const keep = new Set(Object.values(next).flatMap((v) => v.w.map((w) => `${v.h}-${w}.webp`)));
for (const f of readdirSync(OUT)) if (/^[0-9a-f]{10}-\d+\.webp$/.test(f) && !keep.has(f)) unlinkSync(join(OUT, f));

const sorted = Object.fromEntries(Object.entries(next).sort(([a], [b]) => (a < b ? -1 : 1)));
const json = JSON.stringify(sorted) + "\n";
if (!existsSync(MANIFEST) || readFileSync(MANIFEST, "utf8") !== json) writeFileSync(MANIFEST, json);
console.log(`image sizes: ${Object.keys(sorted).length} photos, ${keep.size} files`);
