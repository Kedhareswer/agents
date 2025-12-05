# LangChain JavaScript - Short-term Memory

**Source:** https://docs.langchain.com/oss/javascript/langchain/short-term-memory

## Overview

Short-term memory (thread-level persistence) enables agents to track multi-turn conversations. It stores messages as part of the agent's state, allowing access to full context for a given conversation.

## Usage

To add short-term memory, specify a `checkpointer` when creating an agent:

```javascript
import { createAgent } from "langchain";
import { MemorySaver } from "@langchain/langgraph";

const checkpointer = new MemorySaver();

const agent = createAgent({
  model: "claude-sonnet-4-5-20250929",
  tools: [],
  checkpointer,
});

await agent.invoke(
  { messages: [{ role: "user", content: "hi! i am Bob" }] },
  { configurable: { thread_id: "1" } }
);
```

## Key Concepts

### Thread ID
- Unique identifier for each conversation
- Allows multiple parallel conversations
- Passed via `configurable.thread_id`

### Checkpointer
- Manages state persistence
- `MemorySaver` for in-memory storage
- Database-backed options for production

## Customizing Agent Memory

### Common Patterns

1. **Trim Messages** - Limit conversation length
2. **Delete Messages** - Remove specific messages
3. **Summarize Messages** - Compress conversation history

## Custom Strategies

### Trim Messages
Reduce context window by keeping only recent messages.

### Delete Messages
Remove specific messages from history.

### Summarize Messages
Create summaries of long conversations to maintain context while reducing tokens.

## Accessing Memory

Memory can be accessed in:
- **Tools** - Access conversation history within tool execution
- **Prompts** - Include memory in system prompts
- **Before Model** - Modify memory before model calls
- **After Model** - Update memory after responses

## Production Considerations

For production use, replace `MemorySaver` with database-backed persistence solutions.

## Use Cases
- Multi-turn conversations
- Context-aware responses
- Conversation continuity
- User session management
