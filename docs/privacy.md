# Privacy Notes

MCP tools can pass prompts, file snippets, tool outputs, and operational context to model routes. Treat every remote endpoint as a data processor that needs review before production use.

- Do not commit API keys, bearer tokens, cookies, customer data, or private source code snippets.
- Use placeholder prompts in public examples.
- Keep private endpoint test reports out of public issue templates unless the owner approves disclosure.
- Verify retention, logging, and access-control expectations before routing sensitive data through any gateway.
