# Deep Agents JavaScript - Customization

**Source:** https://docs.langchain.com/oss/javascript/deepagents/customization

## Overview

Learn how to customize deep agents with system prompts, tools, subagents, and more.

## Model Configuration

Deep agents default to `claude-sonnet-4-5-20250929`. You can use any LangChain model object:

### Using Anthropic

```javascript
import { ChatAnthropic } from "@langchain/anthropic";
import { createDeepAgent } from "deepagents";

const agent = createDeepAgent({
  model: new ChatAnthropic({
    model: "claude-sonnet-4-20250514",
    temperature: 0,
  }),
});
```

### Using OpenAI

```javascript
import { ChatOpenAI } from "@langchain/openai";
import { createDeepAgent } from "deepagents";

const agent = createDeepAgent({
  model: new ChatOpenAI({
    model: "gpt-5",
    temperature: 0,
  }),
});
```

## System Prompt

Deep agents come with a built-in system prompt inspired by Claude Code. Customize it for your use case:

```javascript
import { createDeepAgent } from "deepagents";

const researchInstructions = `You are an expert researcher. 
Your job is to conduct thorough research, and then write a polished report.`;

const agent = createDeepAgent({
  systemPrompt: researchInstructions,
});
```

### Default System Prompt Includes

- Instructions for using the planning tool
- File system tool usage guidelines
- Subagent delegation patterns

## Tools

Add custom tools to extend agent capabilities:

```javascript
import { tool } from "langchain";
import { z } from "zod";
import { createDeepAgent } from "deepagents";

const myTool = tool(
  async ({ input }) => {
    return `Processed: ${input}`;
  },
  {
    name: "my_tool",
    description: "Process input data",
    schema: z.object({
      input: z.string(),
    }),
  }
);

const agent = createDeepAgent({
  tools: [myTool],
});
```

## Best Practices

1. **Clear System Prompts** - Be specific about the agent's role and capabilities
2. **Tool Documentation** - Provide detailed descriptions for each tool
3. **Model Selection** - Choose models based on task complexity
4. **Temperature** - Use lower temperatures for deterministic tasks

## Use Cases
- Domain-specific research agents
- Custom workflow automation
- Specialized assistants
- Enterprise integrations
