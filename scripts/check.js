#!/usr/bin/env node
import { readFileSync, readdirSync, statSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generate } from "../bin/tool-router-kit.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const requiredFiles = [
  "README.md",
  "LICENSE",
  "package.json",
  "bin/tool-router-kit.js",
  "scripts/check.js",
  "fixtures/route-policy.json",
  "docs/setup.md",
  "docs/privacy.md",
  "docs/pre-push-evidence.md",
  "docs/utm-links.md",
  ".github/ISSUE_TEMPLATE/config.yml",
  ".github/ISSUE_TEMPLATE/tool-route-help.yml",
  ".github/ISSUE_TEMPLATE/docs-feedback.yml"
];

const riskyClaims = [
  /official\s+(fastmcp|mcp|openai|anthropic|claude)\s+(integration|partner)/i,
  /guaranteed\s+compatible/i,
  /100%\s+compatible/i,
  /supports\s+all\s+tools/i,
  /unlimited\s+(tokens|usage|requests)/i,
  /lowest\s+(price|cost|pricing)/i,
  /no\s+privacy\s+risk/i
];

const secretPatterns = [
  /sk-[A-Za-z0-9_-]{20,}/,
  /ghp_[A-Za-z0-9_]{20,}/,
  /gho_[A-Za-z0-9_]{20,}/,
  /AKIA[0-9A-Z]{16}/,
  /api[_-]?key\s*[:=]\s*["'][^"']{12,}["']/i
];

function fail(message) {
  console.error(`check failed: ${message}`);
  process.exitCode = 1;
}

function walk(dir) {
  const out = [];
  for (const item of readdirSync(dir)) {
    if ([".git", "node_modules", "generated"].includes(item)) continue;
    const full = path.join(dir, item);
    const stat = statSync(full);
    if (stat.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

for (const file of requiredFiles) {
  try {
    statSync(path.join(root, file));
  } catch {
    fail(`missing required file: ${file}`);
  }
}

const packageJson = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
if (packageJson.name !== "fastmcp-openai-compatible-tool-router-kit") fail("unexpected package name");

JSON.parse(readFileSync(path.join(root, "fixtures/route-policy.json"), "utf8"));

const textFiles = walk(root).filter((file) => !file.endsWith(".png"));
for (const file of textFiles) {
  const rel = path.relative(root, file);
  const text = readFileSync(file, "utf8");
  for (const pattern of riskyClaims) {
    if (pattern.test(text)) fail(`risky claim in ${rel}: ${pattern}`);
  }
  for (const pattern of secretPatterns) {
    const flags = pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`;
    const matches = text.match(new RegExp(pattern.source, flags)) || [];
    for (const match of matches) {
      if (/YOUR_TKEN_API_KEY|TKEN_API_KEY|placeholder/i.test(match)) continue;
      fail(`possible secret in ${rel}: ${pattern}`);
    }
  }
}

const readme = readFileSync(path.join(root, "README.md"), "utf8");
const requiredReadmeText = [
  "FastMCP tool router kit",
  "https://www.tken.shop/v1",
  "utm_source=github",
  "docs/pre-push-evidence.md",
  "public movement hold conditions",
  "independent starter kit",
  "Verify the current FastMCP and MCP client docs"
];
for (const phrase of requiredReadmeText) {
  if (!readme.includes(phrase)) fail(`README missing phrase: ${phrase}`);
}

const tmpOut = path.join(tmpdir(), `fastmcp-tool-router-kit-${Date.now()}`);
await generate({ endpoint: "https://www.tken.shop/v1", out: tmpOut });
const manifest = JSON.parse(readFileSync(path.join(tmpOut, "fastmcp-tools.json"), "utf8"));
const policy = JSON.parse(readFileSync(path.join(tmpOut, "route-policy.json"), "utf8"));
const prompts = readFileSync(path.join(tmpOut, "smoke-prompts.md"), "utf8");
if (!Array.isArray(manifest.tools) || manifest.tools.length < 3) fail("generated manifest missing tools");
if (policy.gateway.baseUrl !== "https://www.tken.shop/v1") fail("generated route policy missing endpoint");
if (!prompts.includes("Do not claim production reliability")) fail("generated smoke prompts missing claim guardrail");
rmSync(tmpOut, { recursive: true, force: true });

if (!process.exitCode) {
  console.log(
    JSON.stringify(
      {
        ok: true,
        checked: requiredFiles.length,
        campaign: "fastmcp_tool_router_kit"
      },
      null,
      2
    )
  );
  console.log("Secret and risky-claim scan passed.");
}
