# Deep Agents JavaScript - Middleware

**Source:** https://docs.langchain.com/oss/javascript/deepagents/middleware

## Overview

Deep agents are built with a modular middleware architecture that provides:
1. A planning tool
2. A filesystem for storing context and long-term memories
3. The ability to spawn subagents

When you create a deep agent with `createDeepAgent`, these middleware are automatically attached:
- `TodoListMiddleware`
- `FilesystemMiddleware`
- `SubAgentMiddleware`

Middleware is composable—add as many or as few as needed.

## To-do List Middleware

Provides the `write_todos` tool for task planning and tracking.

```javascript
import { createAgent, todoListMiddleware } from "langchain";

const agent = createAgent({
  model: "claude-sonnet-4-5-20250929",
  middleware: [
    todoListMiddleware({
      // Optional: Custom system prompt addition
      systemPrompt: "Use the write_todos tool to...",
    }),
  ],
});
```

## Filesystem Middleware

Provides file system tools for context management:

| Tool | Description |
|------|-------------|
| `ls` | List files in the filesystem |
| `read_file` | Read entire file or specific lines |
| `write_file` | Write a new file |
| `edit_file` | Edit an existing file |

```javascript
import { createAgent } from "langchain";
import { createFilesystemMiddleware } from "deepagents";

const agent = createAgent({
  model: "claude-sonnet-4-5-20250929",
  middleware: [
    createFilesystemMiddleware({
      backend: undefined,  // Optional: custom backend (defaults to StateBackend)
      systemPrompt: "Write to the filesystem when...",
      customToolDescriptions: {
        ls: "Use the ls tool when...",
        read_file: "Use the read_file tool to...",
      },
    }),
  ],
});
```

### Short-term vs. Long-term Filesystem

- **Short-term** - State-based, scoped to current session
- **Long-term** - Persistent storage across sessions

## Subagent Middleware

Provides the `task` tool for delegating work to specialized subagents.

```javascript
import { tool, createAgent } from "langchain";
import { createSubAgentMiddleware } from "deepagents";
import { z } from "zod";

const getWeather = tool(
  async ({ city }) => `The weather in ${city} is sunny.`,
  {
    name: "get_weather",
    description: "Get the weather in a city.",
    schema: z.object({ city: z.string() }),
  }
);

const agent = createAgent({
  model: "claude-sonnet-4-5-20250929",
  middleware: [
    createSubAgentMiddleware({
      defaultModel: "claude-sonnet-4-5-20250929",
      defaultTools: [],
      subagents: [
        {
          name: "weather",
          description: "This subagent can get weather in cities.",
          systemPrompt: "Use the get_weather tool to get the weather.",
          tools: [getWeather],
          model: "gpt-4o",
          middleware: [],
        },
      ],
    }),
  ],
});
```

### Subagent Configuration

| Property | Description |
|----------|-------------|
| `name` | Unique identifier for the subagent |
| `description` | What the subagent does (helps parent decide when to use) |
| `systemPrompt` | Instructions for the subagent |
| `tools` | Tools available to the subagent |
| `model` | LLM to use (can differ from parent) |
| `middleware` | Additional middleware for the subagent |

## Use Cases
- Complex research with planning
- Document management
- Multi-domain task delegation
- Context-heavy workflows
