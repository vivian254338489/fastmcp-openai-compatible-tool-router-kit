# Setup

This kit is local-first. It generates copy-ready FastMCP-style tool manifest files and route policy notes without calling any remote API.

```bash
npm install
npm run check
npx fastmcp-tool-router-kit generate --endpoint https://www.tken.shop/v1 --out ./generated
```

Use placeholder route names until the owner confirms public model aliases. If you adapt the generated output for a live MCP server, store the API key in `TKEN_API_KEY` or another environment variable, not in committed files.

## Suggested Flow

1. Generate local files.
2. Review `fastmcp-tools.json` for the tools you want to expose.
3. Replace placeholder route names with owner-approved route names.
4. Run a private smoke test against your selected gateway.
5. Document measured behavior before making compatibility or reliability claims.
