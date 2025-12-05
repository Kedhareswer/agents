# Deep Agents JavaScript - Quickstart

**Source:** https://docs.langchain.com/oss/javascript/deepagents/quickstart

## Overview

Build your first deep agent in minutes with planning, file system tools, and subagent capabilities.

## Prerequisites

- Node.js installed
- API key from a model provider (Anthropic, OpenAI, etc.)

## Step 1: Install Dependencies

```bash
npm install deepagents @langchain/tavily
```

## Step 2: Set Up API Keys

```bash
export ANTHROPIC_API_KEY="your-api-key"
export TAVILY_API_KEY="your-tavily-api-key"
```

## Step 3: Create a Search Tool

```javascript
import { tool } from "langchain";
import { TavilySearch } from "@langchain/tavily";
import { z } from "zod";

const internetSearch = tool(
  async ({
    query,
    maxResults = 5,
    topic = "general",
    includeRawContent = false,
  }) => {
    const tavilySearch = new TavilySearch({
      maxResults,
      tavilyApiKey: process.env.TAVILY_API_KEY,
      includeRawContent,
      topic,
    });
    return await tavilySearch._call({ query });
  },
  {
    name: "internet_search",
    description: "Run a web search",
    schema: z.object({
      query: z.string().describe("The search query"),
      maxResults: z.number().optional().default(5),
      topic: z.enum(["general", "news", "finance"]).optional().default("general"),
      includeRawContent: z.boolean().optional().default(false),
    }),
  }
);
```

## Step 4: Create a Deep Agent

```javascript
import { createDeepAgent } from "deepagents";

const researchInstructions = `You are an expert researcher. 
Your job is to conduct thorough research and then write a polished report.

You have access to an internet search tool as your primary means of gathering information.

## \`internet_search\`
Use this to run an internet search for a given query.
`;

const agent = createDeepAgent({
  tools: [internetSearch],
  systemPrompt: researchInstructions,
});
```

## Step 5: Run the Agent

```javascript
const result = await agent.invoke({
  messages: [{ role: "user", content: "What is langgraph?" }],
});

// Print the agent's response
console.log(result.messages[result.messages.length - 1].content);
```

## What Happened?

The deep agent:
1. Received the user's question
2. Used planning capabilities to break down the task
3. Called the internet search tool to gather information
4. Synthesized the results into a coherent response

## Next Steps

- **Customization** - Learn to customize models, prompts, and tools
- **Middleware** - Understand the middleware architecture
- **Long-term Memory** - Add persistent memory across sessions

## Use Cases
- Research assistants
- Report generation
- Information gathering
- Multi-step analysis
