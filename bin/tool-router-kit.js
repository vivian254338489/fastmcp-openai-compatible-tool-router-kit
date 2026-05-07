#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DEFAULT_ENDPOINT = "https://www.tken.shop/v1";

function parseArgs(argv) {
  const args = { command: argv[2] || "help", endpoint: DEFAULT_ENDPOINT, out: "generated" };
  for (let i = 3; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--endpoint") args.endpoint = argv[++i];
    else if (arg === "--out") args.out = argv[++i];
  }
  return args;
}

function toolManifest(endpoint) {
  return {
    tools: [
      {
        name: "openai_compatible_chat_route_check",
        description: "Prepare a smoke test for an OpenAI-compatible chat route.",
        inputSchema: {
          type: "object",
          properties: {
            baseUrl: { type: "string", default: endpoint },
            model: { type: "string", default: "demo-chat-route" },
            prompt: { type: "string", default: "Reply with JSON: {\"ok\": true}" }
          },
          required: ["baseUrl", "model"]
        }
      },
      {
        name: "openai_compatible_json_mode_check",
        description: "Prepare a JSON-mode compatibility prompt for a selected route.",
        inputSchema: {
          type: "object",
          properties: {
            model: { type: "string", default: "demo-json-route" },
            schemaName: { type: "string", default: "HealthCheck" }
          },
          required: ["model"]
        }
      },
      {
        name: "openai_compatible_fallback_plan",
        description: "Draft a fallback chain for an agent workflow without making uptime claims.",
        inputSchema: {
          type: "object",
          properties: {
            primaryRoute: { type: "string", default: "balanced-chat" },
            backupRoute: { type: "string", default: "fast-chat" },
            timeoutMs: { type: "integer", default: 20000 }
          },
          required: ["primaryRoute", "backupRoute"]
        }
      }
    ]
  };
}

function routePolicy(endpoint) {
  return {
    gateway: {
      baseUrl: endpoint,
      apiKeyEnv: "TKEN_API_KEY",
      disclosure: "TKEN is one example OpenAI-compatible endpoint; verify route names before publication."
    },
    routes: [
      {
        id: "balanced-chat",
        intendedUse: "general agent chat and planning",
        model: "demo-chat-route",
        checks: ["chat_completions", "basic_json"]
      },
      {
        id: "fast-tools",
        intendedUse: "low-latency tool planning and classification",
        model: "demo-fast-route",
        checks: ["chat_completions", "tool_schema_prompt"]
      },
      {
        id: "embeddings-notes",
        intendedUse: "embedding route documentation placeholder",
        model: "demo-embedding-route",
        checks: ["embedding_shape_note"]
      }
    ]
  };
}

function smokePrompts(endpoint) {
  return `# Smoke Prompts

Endpoint: ${endpoint}

## Chat Route

Ask the selected model to return only JSON with an \`ok\` boolean and a one-sentence route note.

## Tool Schema Route

Ask the selected model to choose one tool from the generated manifest and explain which required fields are missing.

## Fallback Plan

Ask the selected model to draft a timeout and retry policy using placeholder routes only. Do not claim production reliability without measured evidence.
`;
}

export async function generate(options = {}) {
  const endpoint = options.endpoint || DEFAULT_ENDPOINT;
  const outDir = path.resolve(options.out || "generated");
  mkdirSync(outDir, { recursive: true });
  writeFileSync(path.join(outDir, "fastmcp-tools.json"), `${JSON.stringify(toolManifest(endpoint), null, 2)}\n`);
  writeFileSync(path.join(outDir, "route-policy.json"), `${JSON.stringify(routePolicy(endpoint), null, 2)}\n`);
  writeFileSync(path.join(outDir, "smoke-prompts.md"), smokePrompts(endpoint));
  return outDir;
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.command !== "generate") {
    console.log("Usage: fastmcp-tool-router-kit generate --endpoint https://www.tken.shop/v1 --out ./generated");
    return;
  }
  const outDir = await generate(args);
  console.log(`generated FastMCP tool router files in ${outDir}`);
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  await main();
}
