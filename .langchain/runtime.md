# LangChain JavaScript - Runtime

**Source:** https://docs.langchain.com/oss/javascript/langchain/runtime

## Overview

Runtime provides a way to thread data through your agent without using global state. You can attach values like database connections, user sessions, or configuration to the context and access them inside tools and middleware.

## Benefits

- **Stateless** - No global state pollution
- **Testable** - Easy to mock and test
- **Reusable** - Same agent, different contexts

## Runtime Components

1. **Context** - Static information like user ID, DB connections, or dependencies
2. **Store** - A BaseStore instance for long-term memory
3. **Stream Writer** - Object for streaming via "custom" stream mode

## Defining Context Schema

Use `contextSchema` to define the shape of your runtime context:

```javascript
import * as z from "zod";
import { createAgent } from "langchain";

const contextSchema = z.object({
  userName: z.string(),
});

const agent = createAgent({
  model: "gpt-4o",
  tools: [/* ... */],
  contextSchema,
});

const result = await agent.invoke(
  { messages: [{ role: "user", content: "What's my name?" }] },
  { context: { userName: "John Smith" } }
);
```

## Accessing Runtime

### Inside Tools

Tools can access runtime context through the config parameter:

```javascript
const getUserName = tool(
  (_, config) => {
    return config.context.userName;
  },
  {
    name: "get_user_name",
    description: "Get the current user's name",
    schema: z.object({}),
  }
);
```

### Inside Middleware

Middleware can also access and modify runtime context.

## Use Cases
- User-specific configurations
- Database connection management
- Session handling
- Feature flags
- Multi-tenant applications
- Dependency injection
