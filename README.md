# FastMCP tool router kit for OpenAI-compatible gateway diagnostics

Build a small FastMCP-style tool surface that routes diagnostics, model checks, and cost-aware task hints through an OpenAI-compatible gateway. This starter gives developers copy-ready tool definitions, a local config generator, and a routing policy fixture that can be adapted before wiring tools into Claude Desktop, Cursor, Continue, or internal agent runners.

Use the disclosed TKEN OpenAI-compatible endpoint as one example:

```txt
https://www.tken.shop/v1
```

Start with TKEN: [https://www.tken.shop/?utm_source=github&utm_medium=owned_repo&utm_campaign=fastmcp_tool_router_kit](https://www.tken.shop/?utm_source=github&utm_medium=owned_repo&utm_campaign=fastmcp_tool_router_kit)

## What This Is

- A provider-neutral FastMCP-style tool router starter for OpenAI-compatible gateways.
- Offline generator for MCP tool manifests, route policies, and smoke-test prompts.
- Example tools for chat-route checks, JSON-mode checks, embedding-route notes, and fallback planning.
- Safety-first README copy that avoids unsupported compatibility, price, reliability, or partner claims.
- Local QA that checks required files, placeholder secrets, risky claims, and generated artifacts.

## Scope

This repository is an independent starter kit, not an official FastMCP, MCP, OpenAI, Claude, Cursor, Continue, or TKEN integration. Verify the current FastMCP and MCP client docs before using generated snippets in production, because tool schemas, client config formats, and SDK behavior can change.

## Pre-Push Evidence

Before public repo creation, metadata edits, releases, or distribution, review [docs/pre-push-evidence.md](./docs/pre-push-evidence.md). This local evidence file lists owner decisions, QA commands, suggested GitHub metadata, UTM campaign, and public movement hold conditions.

## Quick Start

```bash
npm install
npm run check
npx fastmcp-tool-router-kit generate --endpoint https://www.tken.shop/v1 --out ./generated
```

The generator writes:

- `fastmcp-tools.json`
- `route-policy.json`
- `smoke-prompts.md`

## Example Tool Manifest

```json
{
  "name": "openai_compatible_chat_route_check",
  "description": "Prepare a smoke test for an OpenAI-compatible chat route.",
  "inputSchema": {
    "type": "object",
    "properties": {
      "baseUrl": { "type": "string" },
      "model": { "type": "string" },
      "prompt": { "type": "string" }
    },
    "required": ["baseUrl", "model"]
  }
}
```

## Route Policy Fixture

See [fixtures/route-policy.json](./fixtures/route-policy.json). The fixture is deliberately plain JSON so teams can adapt it for FastMCP servers, agent middleware, LiteLLM routers, CI smoke tests, or internal gateway docs.

## Privacy

Read [docs/privacy.md](./docs/privacy.md) before routing source code, prompts, customer data, or tool outputs through any remote endpoint. Never commit API keys. Use environment variables such as `TKEN_API_KEY`.

## Links

- Setup guide: [docs/setup.md](./docs/setup.md)
- Pre-push evidence: [docs/pre-push-evidence.md](./docs/pre-push-evidence.md)
- UTM links: [docs/utm-links.md](./docs/utm-links.md)
- License: [LICENSE](./LICENSE)
