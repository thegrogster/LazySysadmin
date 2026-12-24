// Stops a post from publishing with unfinished notes or private details in it.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const rules = [
  [/\[\[FILL IN/i, "unfinished note"],
  [/\b192\.168\.(?!1\.)\d+\.\d+/, "private address (use 192.168.1.x in examples)"],
  [/\b10\.\d+\.\d+\.\d+/, "private address (use 192.168.1.x in examples)"],
  [/\b172\.(1[6-9]|2\d|3[01])\.\d+\.\d+/, "private address (use 192.168.1.x in examples)"],
  [/\b100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+/, "Tailscale address"],
  [/\b(?!blog\.)[a-z0-9-]+(\.[a-z0-9-]+)*\.thegrogster\.com/i, "internal hostname"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "private key"],
  [/\b(gh[pousr]_[A-Za-z0-9]{20,}|github_pat_\w{20,}|AKIA[0-9A-Z]{16})/, "access token"],
];

let problems = 0;
for (const file of readdirSync("src", { recursive: true })) {
  if (!/\.(md|njk|js|css|svg)$/.test(file)) continue;
  readFileSync(join("src", file), "utf8").split("\n").forEach((line, i) => {
    for (const [pattern, reason] of rules) {
      if (pattern.test(line)) {
        console.error(`src/${file}:${i + 1}: ${reason}`);
        problems++;
      }
    }
  });
}

if (problems) {
  console.error(`\n${problems} thing(s) to fix before this can be published.`);
  process.exit(1);
}
console.log("Post check passed.");
