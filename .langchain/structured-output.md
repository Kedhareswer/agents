# LangChain JavaScript - Structured Output

**Source:** https://docs.langchain.com/oss/javascript/langchain/structured-output

## Overview

Structured output constrains agent responses to follow defined formats. This is useful for data extraction, form filling, and ensuring consistent response formats.

## Response Format

Define structured output using `responseFormat` in `createAgent`:

```javascript
type ResponseFormat = (
  | ZodSchema<StructuredResponseT>  // a Zod schema
  | Record<string, unknown>          // a JSON Schema
)

const agent = createAgent({
  // ...
  responseFormat: ResponseFormat | ResponseFormat[]
});
```

## Strategies

### Provider Strategy

Uses native structured output features when supported by the model:

```javascript
import * as z from "zod";
import { createAgent, providerStrategy } from "langchain";

const ContactInfo = z.object({
  name: z.string().describe("The name of the person"),
  email: z.string().describe("The email address of the person"),
  phone: z.string().describe("The phone number of the person"),
});

const agent = createAgent({
  model: "gpt-5",
  tools: [],
  responseFormat: providerStrategy(ContactInfo)
});

const result = await agent.invoke({
  messages: [{ role: "user", content: "Extract contact info from: John Doe, john@example.com, (555) 123-4567" }]
});

console.log(result.structuredResponse);
// { name: "John Doe", email: "john@example.com", phone: "(555) 123-4567" }
```

### Tool Calling Strategy

Uses tool calling to enforce structured output:

```javascript
import { toolStrategy } from "langchain";

const agent = createAgent({
  responseFormat: toolStrategy(z.object({ ... }))
});
```

## Schema Types

- **Zod Schema** - TypeScript-first schema validation
- **JSON Schema** - Standard JSON schema objects

## Custom Tool Message Content

Customize how tool results are formatted in structured output.

## Error Handling

Handle validation errors and malformed responses gracefully.

## Use Cases
- Data extraction from text
- Form filling automation
- API response formatting
- Consistent chatbot responses
- Information parsing
