import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, readdirSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { homedir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { soundtrack } from "./soundtrack.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split("=")));
const fps = Number(args.fps ?? 30);
const video = args.video ?? "promo";
const out = resolve(args.out ?? join(here, "out", `${video}.mp4`));
const W = 1080, H = 1920;

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const root = join(homedir(), ".cache", "ms-playwright");
  for (const dir of existsSync(root) ? readdirSync(root).sort().reverse() : []) {
    if (!dir.startsWith("chromium-")) continue;
    for (const sub of ["chrome-linux64", "chrome-linux"]) {
      const bin = join(root, dir, sub, "chrome");
      if (existsSync(bin)) return bin;
    }
  }
  throw new Error("No Chromium found: set CHROME=/path/to/chrome or run `npx playwright install chromium`");
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript" };
const LOAD_TIMEOUT_MS = 120000;
const server = createServer(async (req, res) => {
  const path = join(here, decodeURIComponent(new URL(req.url, "http://x").pathname));
  try {
    if (!path.startsWith(here)) throw new Error("outside");
    res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream" });
    res.end(await readFile(path));
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(0, "127.0.0.1");
await once(server, "listening");

const browser = await chromium.launch({
  executablePath: findChrome(),
  args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"],
});
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
page.on("pageerror", (e) => console.error("page error:", e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/index.html?render&video=${encodeURIComponent(video)}`);
await page.waitForFunction(() => window.ready === true, null, { timeout: LOAD_TIMEOUT_MS });
const duration = Number(args.duration ?? (await page.evaluate(() => window.DURATION)));
await mkdir(dirname(out), { recursive: true });

if (args.stills) {
  for (const t of args.stills.split(",").map(Number)) {
    await page.evaluate((t) => window.renderAt(t), t);
    const file = join(dirname(out), `${video}-${String(t.toFixed(1)).padStart(5, "0")}.png`);
    await writeFile(file, await page.screenshot({ type: "png" }));
    console.log(file);
  }
} else {
  const ff = spawn("ffmpeg", [
    "-loglevel", "error", "-y",
    "-f", "image2pipe", "-framerate", String(fps), "-i", "-",
    "-f", "lavfi", "-t", String(duration), "-i", soundtrack(video, duration),
    "-map", "0:v", "-map", "1:a",
    "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p",
    "-af", `alimiter=limit=0.8:level=false,afade=t=out:st=${duration - 1}:d=1`, "-c:a", "aac", "-b:a", "160k",
    "-movflags", "+faststart", "-shortest", out,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const frames = Math.round(duration * fps);
  const started = Date.now();
  for (let i = 0; i < frames; i++) {
    await page.evaluate((t) => window.renderAt(t), i / fps);
    const jpg = await page.screenshot({ type: "jpeg", quality: 92 });
    if (!ff.stdin.write(jpg)) await once(ff.stdin, "drain");
    if (i % fps === 0) process.stdout.write(`\rframe ${i}/${frames} (${((Date.now() - started) / 1000).toFixed(0)}s)`);
  }
  ff.stdin.end();
  const [code] = await once(ff, "close");
  console.log(code === 0 ? `\n${out}` : `\nffmpeg failed (${code})`);
}

await browser.close();
server.close();
