// Stops private information from going public.
//   node security/check.mjs          checks the build/ folder (run by "npm run deploy")
//   node security/check.mjs --push   checks what a "git push" would upload (run by security/hooks/pre-push)
// The matched text is never printed, only the file name and the kind of problem.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import exifr from "exifr";

const require = createRequire(import.meta.url);
const readPdf = require("pdf-parse/lib/pdf-parse.js");

const TEXT_FILE = /(\.(js|jsx|mjs|cjs|ts|tsx|html|css|json|map|md|txt|svg|xml|yml|yaml|ini|pem|key|env)|(^|\/)\.env[^/]*)$/i;
const PHOTO = /\.(jpe?g|png|tiff?|heic|webp)$/i;
const PDF = /\.pdf$/i;
const SKIP = /(^|\/)(package-lock\.json$|node_modules\/)/;

// North American numbers written with brackets, dashes, dots or +1, and tel: links.
const PHONE = /(?<![\w.])(?:\(\d{3}\) ?\d{3}[-.]\d{4}|\d{3}-\d{3}-\d{4}|\d{3}\.\d{3}\.\d{4}|\+1[ .-]?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4})(?![\w.])|tel:\+?[\d().-]{7,}/;
// Documents also write numbers with spaces only.
const PHONE_IN_PDF = new RegExp(`${PHONE.source}|(?<!\\d)\\d{3} \\d{3} \\d{4}(?!\\d)`);
const STREET = /\b\d{1,5}(?:-\d{1,4})? +(?:[A-Z][A-Za-z]*\.? +|\d+(?:st|nd|rd|th) +){1,3}(?:Street|St\.|Avenue|Ave\b|Road|Rd\.|Boulevard|Blvd\b|Drive|Lane|Court|Place|Terrace|Parkway)\b/;
const SECRET = new RegExp(
  [
    "-----BEGIN [A-Z ]*PRIVATE KEY",
    "AKIA[0-9A-Z]{16}",
    "AIza[0-9A-Za-z_-]{35}",
    "gh[pousr]_[0-9A-Za-z]{36}",
    "github_pat_[0-9A-Za-z_]{40,}",
    "xox[abp]-[0-9A-Za-z-]{10,}",
    "sk-[A-Za-z0-9_-]{32,}",
    "(?:[Pp]assword|PASSWORD|[Ss]ecret(?:[_-]?[Kk]ey)?|SECRET(?:_KEY)?|[Pp]rivate[_-]?[Kk]ey|[Aa]ccess[_-]?[Tt]oken)[\"']?\\s*[:=]\\s*[\"'`][^\"'`\\s]{8,}[\"'`]",
  ].join("|"),
);

async function problemsIn(name, data) {
  const found = [];
  if (PDF.test(name)) {
    let pdf;
    try {
      // A copy of its own: pdf-parse misreads small files that share Node's memory pool.
      pdf = await readPdf(new Uint8Array(data));
    } catch {
      return ["PDF could not be read, so it cannot be checked"];
    }
    if (!pdf.text.trim()) return ["PDF has no readable text, so it cannot be checked"];
    if (PHONE_IN_PDF.test(pdf.text)) found.push("phone number");
    if (STREET.test(pdf.text)) found.push("street address");
    if (SECRET.test(pdf.text)) found.push("password or secret key");
    if (pdf.info?.Author) found.push("PDF has an author name in its hidden details");
  } else if (PHOTO.test(name)) {
    const location = await exifr.gps(data).catch(() => undefined);
    if (location) found.push("photo has a GPS location");
  } else if (TEXT_FILE.test(name)) {
    let text = data.toString("utf8");
    // Drawing coordinates in SVG files can look like phone numbers.
    if (/\.svg$/i.test(name)) text = text.replace(/\s(d|points)="[^"]*"/g, "");
    if (PHONE.test(text)) found.push("phone number");
    if (STREET.test(text)) found.push("street address");
    if (SECRET.test(text)) found.push("password or secret key");
  }
  return found;
}

const wanted = (name) => !SKIP.test(name) && (PDF.test(name) || PHOTO.test(name) || TEXT_FILE.test(name));

function* filesIn(folder) {
  for (const entry of fs.readdirSync(folder, { withFileTypes: true })) {
    const full = path.join(folder, entry.name);
    if (entry.isDirectory()) yield* filesIn(full);
    else yield full;
  }
}

function builtFiles() {
  if (!fs.existsSync("build")) throw new Error('There is no build folder. Run "npm run build" first.');
  return [...filesIn("build")]
    .map((file) => ({ name: file.split(path.sep).join("/"), read: () => fs.readFileSync(file) }))
    .filter((file) => wanted(file.name));
}

const git = (...args) => execFileSync("git", args, { maxBuffer: 512 * 1024 * 1024 });

// Git passes one line per branch being pushed: local ref, local commit, remote ref, remote commit.
function pushedFiles() {
  const files = new Map();
  const isNone = (sha) => /^0+$/.test(sha);
  const known = (sha) => {
    try {
      execFileSync("git", ["cat-file", "-e", `${sha}^{commit}`], { stdio: "ignore" });
      return true;
    } catch {
      return false;
    }
  };
  for (const line of fs.readFileSync(0, "utf8").split("\n").filter(Boolean)) {
    const [, local, , remote] = line.split(" ");
    if (isNone(local)) continue; // deleting a branch uploads nothing
    const range = !isNone(remote) && known(remote) ? [local, `^${remote}`] : [local, "--not", "--remotes"];
    // Every file version in the new commits counts, even if a later commit removes it.
    for (const entry of git("rev-list", "--objects", ...range).toString("utf8").split("\n")) {
      const space = entry.indexOf(" ");
      if (space < 0) continue;
      const sha = entry.slice(0, space);
      const name = entry.slice(space + 1);
      if (wanted(name) && git("cat-file", "-t", sha).toString().trim() === "blob") {
        files.set(`${sha} ${name}`, { name, read: () => git("cat-file", "blob", sha) });
      }
    }
  }
  return [...files.values()];
}

const pushing = process.argv.includes("--push");
const action = pushing ? "pushed" : "published";

try {
  const files = pushing ? pushedFiles() : builtFiles();
  const problems = [];
  for (const file of files) {
    for (const problem of await problemsIn(file.name, file.read())) problems.push(`  ${file.name}: ${problem}`);
  }
  if (problems.length) {
    console.error(`\nSECURITY CHECK STOPPED. Nothing was ${action}.\n${problems.join("\n")}\n`);
    console.error("Fix or remove these, then try again. See security/README.md.\n");
    process.exit(1);
  }
  console.log(`Security check passed (${files.length} files).`);
} catch (error) {
  console.error(`\nSECURITY CHECK COULD NOT RUN. Nothing was ${action}.\n  ${error.message}\n`);
  process.exit(1);
}
