#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function readJson(filePath) {
  const resolved = path.resolve(filePath);
  try {
    return JSON.parse(fs.readFileSync(resolved, "utf8"));
  } catch (error) {
    throw new Error(`Could not read JSON at ${resolved}: ${error.message}`);
  }
}

function assertArray(value, label) {
  if (!Array.isArray(value)) {
    throw new Error(`${label} must be an array`);
  }
}

export function buildRoutePlan(config, catalog) {
  const profileName = config.default_route_profile;
  const profile = config.route_profiles?.find((item) => item.name === profileName);
  if (!profile) {
    throw new Error(`default_route_profile "${profileName}" was not found`);
  }

  assertArray(config.tool_allowlist, "tool_allowlist");
  assertArray(config.blocked_tags, "blocked_tags");
  assertArray(catalog.tools, "tools");

  const allowedNames = new Set(config.tool_allowlist);
  const blockedTags = new Set(config.blocked_tags);
  const reviewTags = new Set(config.review_required_tags ?? []);

  const selected = [];
  const skipped = [];

  for (const tool of catalog.tools) {
    const tags = tool.tags ?? [];
    const blocked = tags.filter((tag) => blockedTags.has(tag));
    const allowed = allowedNames.has(tool.name);

    if (!allowed || blocked.length > 0) {
      skipped.push({
        name: tool.name,
        reason: !allowed ? "not_in_allowlist" : `blocked_tag:${blocked.join(",")}`
      });
      continue;
    }

    selected.push({
      name: tool.name,
      server: tool.server,
      summary: tool.summary,
      priority: tool.priority ?? 100,
      route_profile: profile.name,
      requires_review: tags.some((tag) => reviewTags.has(tag)),
      tags
    });
  }

  selected.sort((left, right) => {
    if (left.priority !== right.priority) {
      return left.priority - right.priority;
    }
    return left.name.localeCompare(right.name);
  });

  return {
    profile,
    selected,
    skipped,
    smoke_tests: config.smoke_tests ?? []
  };
}

function printPlan(plan) {
  const reviewCount = plan.selected.filter((tool) => tool.requires_review).length;
  console.log(`Route profile: ${plan.profile.name}`);
  console.log(`Gateway base_url: ${plan.profile.base_url}`);
  console.log(`Model placeholder: ${plan.profile.model}`);
  console.log(`Allowed tools: ${plan.selected.length}`);
  console.log(`Review required: ${reviewCount}`);
  console.log("");

  for (const tool of plan.selected) {
    const review = tool.requires_review ? " review" : " auto";
    console.log(`- ${tool.name} [${tool.server}] priority=${tool.priority}${review}`);
    console.log(`  ${tool.summary}`);
  }

  if (plan.skipped.length > 0) {
    console.log("");
    console.log("Skipped tools:");
    for (const skipped of plan.skipped) {
      console.log(`- ${skipped.name}: ${skipped.reason}`);
    }
  }
}

function main(argv) {
  const [command, configPath, catalogPath] = argv.slice(2);
  if (command !== "plan" || !configPath || !catalogPath) {
    console.error("Usage: mcp-tool-router-kit plan <router.config.json> <tools.catalog.json>");
    return 2;
  }

  const plan = buildRoutePlan(readJson(configPath), readJson(catalogPath));
  printPlan(plan);
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  process.exitCode = main(process.argv);
}
