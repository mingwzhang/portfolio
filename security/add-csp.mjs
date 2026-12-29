// Adds a Content Security Policy to the built page: the browser then loads and
// contacts only the places listed here. Run by "npm run build".
// Add a new outside service here, or the browser will block it.
import fs from "node:fs";

const policy = {
  "default-src": ["'self'"],
  "script-src": ["'self'", "https://www.google.com/recaptcha/", "https://www.gstatic.com/recaptcha/"],
  "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
  "font-src": ["'self'", "data:", "https://fonts.gstatic.com"],
  // The last two hosts serve the DaVinci Resolve and Spine2D skill icons.
  "img-src": ["'self'", "data:", "https://upload.wikimedia.org", "https://styles.redditmedia.com"],
  "media-src": ["'self'"],
  "connect-src": ["'self'", "https://api.emailjs.com", "https://www.google.com/recaptcha/"],
  "frame-src": ["'self'", "https://www.google.com/recaptcha/", "https://recaptcha.google.com/recaptcha/"],
  "object-src": ["'self'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
};

const file = "build/index.html";
const content = Object.entries(policy)
  .map(([rule, sources]) => `${rule} ${sources.join(" ")}`)
  .join("; ");
const html = fs.readFileSync(file, "utf8");
const marker = /<meta charset="utf-8"\s*\/?>/i;
if (!marker.test(html)) throw new Error(`Could not add the security policy: no charset tag in ${file}`);
fs.writeFileSync(file, html.replace(marker, (tag) => `${tag}<meta http-equiv="Content-Security-Policy" content="${content}">`));
console.log("Added the content security policy.");
