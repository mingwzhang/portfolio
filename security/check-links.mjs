// Lists outside links in the website that no longer work.
//   npm run check-links
import fs from "node:fs";
import path from "node:path";

const folder = process.argv[2] || "src";
const links = new Set();
(function collect(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collect(full);
    else if (/\.(js|css)$/i.test(entry.name)) {
      for (const [url] of fs.readFileSync(full, "utf8").matchAll(/https?:\/\/[^\s"'`)\\<>]+/g)) {
        // Skip XML names such as http://www.w3.org, and addresses built from variables.
        if (!url.includes("www.w3.org") && !url.includes("${")) links.add(url);
      }
    }
  }
})(folder);

async function check(url) {
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (link check)" },
      signal: AbortSignal.timeout(15000),
    });
    await response.body?.cancel();
    if (response.ok) return "ok";
    if (response.status === 404 || response.status === 410) return `BROKEN (${response.status})`;
    // Some sites, LinkedIn for one, refuse automatic visits.
    return `open it yourself (answered ${response.status})`;
  } catch (error) {
    return `open it yourself (${error.cause?.code || error.name})`;
  }
}

const results = await Promise.all([...links].sort().map(async (url) => [await check(url), url]));
for (const [result, url] of results) console.log(`${result.padEnd(36)} ${url}`);
const broken = results.filter(([result]) => result.startsWith("BROKEN")).length;
console.log(`\n${results.length} links checked, ${broken} broken.`);
process.exitCode = broken ? 1 : 0;
