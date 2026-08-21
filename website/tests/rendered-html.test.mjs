import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";
import test from "node:test";

const port = 4399;
const origin = `http://127.0.0.1:${port}`;
let server;

test.before(async () => {
  const nextBin = fileURLToPath(new URL("../node_modules/next/dist/bin/next", import.meta.url));
  server = spawn(process.execPath, [nextBin, "start", "-p", String(port)], {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    env: { ...process.env, NODE_ENV: "production", NEXT_TELEMETRY_DISABLED: "1" },
    stdio: ["ignore", "pipe", "pipe"],
  });

  let startupError = "";
  server.stderr.on("data", (chunk) => { startupError += chunk.toString(); });

  for (let attempt = 0; attempt < 80; attempt += 1) {
    if (server.exitCode !== null) {
      throw new Error(`Next.js test server exited during startup.\n${startupError}`);
    }
    try {
      const response = await fetch(origin);
      if (response.ok) return;
    } catch {
      // The server is still starting.
    }
    await delay(250);
  }

  throw new Error(`Timed out waiting for the Next.js test server.\n${startupError}`);
});

test.after(() => {
  server?.kill("SIGTERM");
});

async function render(pathname = "/") {
  return fetch(`${origin}${pathname}`, { headers: { accept: "text/html" } });
}

test("server-renders the Self-Patching landing page", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /<title>Self-Patching/);
  assert.match(html, /An Approach to Awareness and Development/);
  assert.match(html, /Explore Knowledge Base/);
  assert.match(html, /Observe/);
  assert.match(html, /Contribute to Self-Patching/);
  assert.match(html, /Vusal Khalilov/);
  assert.match(html, /href="\/#contribute"/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/);
});

test("contribution endpoint rejects an incomplete submission", async () => {
  const response = await fetch(`${origin}/api/contributions`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ type: "feedback", message: "" }),
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    ok: false,
    message: "Please add a little more detail to your message.",
  });
});

test("production submission fails honestly when delivery is not configured", async () => {
  const response = await fetch(`${origin}/api/contributions`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      type: "feedback",
      message: "A complete submission that reaches the delivery adapter.",
    }),
  });

  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), {
    ok: false,
    message: "Your contribution could not be sent right now. Please try again or use the email option below.",
  });
});

test("server-renders both Knowledge Base modes", async () => {
  const [discover, browse] = await Promise.all([render("/knowledge"), render("/knowledge/browse")]);
  assert.equal(discover.status, 200);
  assert.equal(browse.status, 200);
  assert.match(await discover.text(), /Swipe up or use arrow keys/);
  assert.match(await browse.text(), /Search titles, creators, or tags/);
});

test("generated data reflects the canonical repository", async () => {
  const raw = await readFile(new URL("../app/data/resources.generated.json", import.meta.url), "utf8");
  const resources = JSON.parse(raw);
  assert.equal(resources.length, 79);
  assert.ok(resources.every((resource) => resource.id && resource.title && resource.type));
  assert.ok(resources.every((resource) => resource.githubUrl.includes("Rendorf/SelfPatchingKB")));
  assert.ok(resources.some((resource) => resource.tags.includes("meaning")));
});
