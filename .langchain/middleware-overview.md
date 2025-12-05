# LangChain JavaScript - Middleware Overview

**Source:** https://docs.langchain.com/oss/javascript/langchain/middleware/overview

## Overview

Middleware provides a way to control and customize agent execution at every step. It allows you to intercept and modify data flow at key points without changing core agent logic.

## Use Cases

- **Tracking** - Logging, analytics, and debugging agent behavior
- **Transforming** - Prompts, tool selection, and output formatting
- **Reliability** - Retries, fallbacks, and early termination logic
- **Safety** - Rate limits, guardrails, and PII detection

## Adding Middleware

Pass middleware to `createAgent`:

```javascript
import {
  createAgent,
  summarizationMiddleware,
  humanInTheLoopMiddleware,
} from "langchain";

const agent = createAgent({
  model: "gpt-4o",
  tools: [...],
  middleware: [summarizationMiddleware, humanInTheLoopMiddleware],
});
```

## The Agent Loop

Middleware hooks into the agent's execution loop at various points:
1. Before model calls
2. After model responses
3. Around tool execution

## Additional Resources

- **Built-in Middleware** - Pre-built middleware for common use cases
- **Custom Middleware** - Build your own with hooks and decorators
- **Middleware API Reference** - Complete API documentation
- **Testing Agents** - Test agents with LangSmith

## Key Benefits

- Composable and reusable
- Non-invasive to core logic
- Flexible execution control
- Easy to add/remove functionality

## Use Cases
- Conversation summarization
- Human approval workflows
- Rate limiting
- Content filtering
- Dynamic model selection
- Error handling and retries
