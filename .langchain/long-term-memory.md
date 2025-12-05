# LangChain JavaScript - Long-term Memory

**Source:** https://docs.langchain.com/oss/javascript/langchain/long-term-memory

## Overview

Long-term memory enables agents to store and retrieve information across sessions. LangChain agents use LangGraph persistence for this capability.

**Note:** This is a more advanced topic requiring knowledge of LangGraph.

## Memory Storage

LangGraph stores long-term memories as JSON documents in a store. Each memory is organized under:
- **Namespace** - Similar to a folder (often includes user/org IDs)
- **Key** - Like a file name (distinct identifier)

## Example: Using InMemoryStore

```javascript
import { InMemoryStore } from "@langchain/langgraph";

const embed = (texts: string[]): number[][] => {
  // Replace with actual embedding function
  return texts.map(() => [1.0, 2.0]);
};

// Use DB-backed store in production
const store = new InMemoryStore({ index: { embed, dims: 2 } });

const userId = "my-user";
const applicationContext = "chitchat";
const namespace = [userId, applicationContext];

// Store a memory
await store.put(
  namespace,
  "a-memory",
  {
    rules: [
      "User likes short, direct language",
      "User only speaks English & TypeScript",
    ],
    "my-key": "my-value",
  }
);

// Get memory by ID
const item = await store.get(namespace, "a-memory");

// Search memories with filtering and vector similarity
const items = await store.search(
  namespace,
  { filter: { "my-key": "my-value" }, query: "language preferences" }
);
```

## Reading Long-term Memory in Tools

Tools can access the store to read user preferences and history.

## Writing Long-term Memory from Tools

Tools can update the store with new information learned during conversations.

## Production Considerations

- Use database-backed stores instead of InMemoryStore
- Consider memory organization strategies
- Implement memory cleanup/expiration policies

## Use Cases
- User preference storage
- Conversation history across sessions
- Learning user patterns
- Personalization
- Knowledge accumulation
