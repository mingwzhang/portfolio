// Turns on the checks in security/hooks for this copy of the repository.
// "npm install" runs this, so each new clone gets them.
import { execFileSync } from "node:child_process";

try {
  execFileSync("git", ["config", "core.hooksPath", "security/hooks"], { stdio: "ignore" });
} catch {
  console.warn("Push check not turned on: this folder is not a git repository.");
}
