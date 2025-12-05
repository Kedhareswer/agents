# LangChain JavaScript - Tools

**Source:** https://docs.langchain.com/oss/javascript/langchain/tools

## Overview

Tools are components that agents call to perform actions. They extend model capabilities beyond text generation, allowing models to interface directly with external systems such as APIs, databases, or file systems using structured input.

## Supported Providers
- OpenAI
- Anthropic
- Google (Gemini)
- And more via provider integrations

## Creating Tools

### Basic Tool Definition

```javascript
import { tool } from "langchain";
import * as z from "zod";

const getWeather = tool(
  (input) => `It's sunny in ${input.city}.`,
  {
    name: "get_weather",
    description: "Get the weather for a given city",
    schema: z.object({
      city: z.string().describe("The city to get weather for"),
    }),
  }
);
```

## Tool Components

1. **Name** - Unique identifier for the tool
2. **Description** - Explains what the tool does (helps LLM decide when to use it)
3. **Schema** - Defines input parameters (often using Zod for validation)
4. **Function** - The actual implementation

## Accessing Context

Tools can access an agent's runtime context through the config parameter:

```javascript
const getUserName = tool(
  (_, config) => {
    return config.context.user_name;
  },
  {
    name: "get_user_name",
    description: "Get the current user's name",
    schema: z.object({}),
  }
);
```

## Built-in Tools

LangChain provides many pre-built tool integrations for common use cases.

## Use Cases
- API integrations
- Database queries
- File system operations
- Web searches
- External service calls
- Data retrieval and processing
