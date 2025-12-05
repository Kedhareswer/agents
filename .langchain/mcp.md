# LangChain JavaScript - Model Context Protocol (MCP)

**Source:** https://docs.langchain.com/oss/javascript/langchain/mcp

## Overview

Model Context Protocol (MCP) is an open protocol for describing tools and data sources in a model-agnostic format. LangChain provides `@langchain/mcp-adapters` for integrating MCP tools.

## Installation

```bash
npm install @langchain/mcp-adapters
```

## Quickstart

Use `MultiServerMCPClient` to connect to multiple MCP servers:

```javascript
import { MultiServerMCPClient } from "@langchain/mcp-adapters";
import { ChatAnthropic } from "@langchain/anthropic";
import { createAgent } from "langchain";

const client = new MultiServerMCPClient({
  math: {
    transport: "stdio",  // Local subprocess communication
    command: "node",
    args: ["/path/to/math_server.js"],
  },
  weather: {
    transport: "streamable_http",  // HTTP-based remote server
    url: "http://localhost:8000/mcp",
  },
});

const tools = await client.getTools();

const agent = createAgent({
  model: "claude-sonnet-4-5-20250929",
  tools,
});

const mathResponse = await agent.invoke({
  messages: [{ role: "user", content: "what's (3 + 5) x 12?" }],
});

const weatherResponse = await agent.invoke({
  messages: [{ role: "user", content: "what is the weather in nyc?" }],
});
```

## Custom Servers

Build your own MCP servers for custom functionality.

## Transports

### HTTP (Streamable HTTP)
- Server runs as an independent process
- Handles HTTP requests
- Supports remote servers
- Good for production deployments

### stdio
- Client launches server as a subprocess
- Communicates via standard input/output
- Best for local tools and simple setups
- Good for development

## Core Features

### Tools
MCP servers expose tools that can be used by LangChain agents.

### Stateful Sessions
For stateful servers, use `ClientSession` to maintain state across requests.

## Use Cases
- Integrating external tool providers
- Building modular agent architectures
- Connecting to third-party MCP servers
- Creating reusable tool libraries
- Cross-platform tool sharing
