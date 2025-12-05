# LangChain JavaScript - Custom Middleware

**Source:** https://docs.langchain.com/oss/javascript/langchain/middleware/custom

## Overview

Build your own middleware with hooks and decorators to customize agent behavior beyond built-in options.

## Hooks

### Node-style Hooks
Run sequentially at specific execution points.

### Wrap-style Hooks
Run around each model or tool call, allowing you to wrap and modify behavior.

## Creating Middleware

Use `createMiddleware` to define custom middleware:

```javascript
import { createMiddleware, initChatModel } from "langchain";

const dynamicModelSelection = createMiddleware({
  name: "DynamicModelSelection",
  // ... hook implementations
});
```

## Custom State Schema

Define custom state properties for your middleware to use.

## Custom Context

Access and modify the agent's runtime context.

## Execution Order

Middleware executes in the order specified in the array. Place critical middleware first.

## Agent Jumps

Control agent flow by jumping to specific states or terminating early.

## Best Practices

- Clearly document any custom state properties
- Unit test middleware independently before integrating
- Consider execution order - place critical middleware first
- Use built-in middleware when possible
- Handle errors gracefully - don't let middleware errors crash the agent
- Use appropriate hook types:
  - **Node-style** for sequential logic (logging, validation)
  - **Wrap-style** for control flow (retry, fallback, caching)

## Examples

### Dynamic Model Selection
Switch between models based on task complexity:

```javascript
const basicModel = new ChatOpenAI({ model: "gpt-4o-mini" });
const advancedModel = new ChatOpenAI({ model: "gpt-4o" });

const dynamicModelSelection = createMiddleware({
  name: "DynamicModelSelection",
  // ... select model based on context
});
```

### Tool Call Monitoring
Log and track all tool calls for analytics.

### Dynamically Selecting Tools
Filter available tools based on context or user permissions.

### Working with System Messages
Modify system prompts dynamically.

## Use Cases
- Custom logging and analytics
- Dynamic model routing
- Context-aware tool filtering
- Custom guardrails
- Business logic integration
