# LangGraph JavaScript - Memory

**Source:** https://docs.langchain.com/oss/javascript/langgraph/memory

## Overview

LangGraph provides two types of memory for agents:

1. **Short-term Memory** - Thread-scoped, tracks ongoing conversations
2. **Long-term Memory** - Cross-session, shared across threads

## Short-term Memory

Tracks the ongoing conversation by maintaining message history within a session.

### How It Works
- Managed as part of agent's state
- Persisted using a checkpointer
- Thread can be resumed at any time
- Updates when graph is invoked or step completes
- Read at the start of each step

### Managing Short-term Memory
- Trim old messages
- Summarize conversations
- Delete specific messages

## Long-term Memory

Stores user-specific or application-level data across sessions.

### Characteristics
- Shared across conversational threads
- Can be recalled at any time, in any thread
- Scoped to custom namespaces (not just thread ID)
- Stored in LangGraph stores

### Memory Types (Inspired by Human Memory)

#### Semantic Memory
Facts and knowledge about the world or user:
- User preferences
- Domain knowledge
- Learned information

#### Episodic Memory
Experiences and events:
- Past conversations
- User interactions
- Historical context

#### Procedural Memory
Rules and how-to knowledge:
- Learned behaviors
- Process patterns
- Best practices

## When to Update Memories

### On the Hot Path
- Agent decides to remember before responding
- Immediate, synchronous updates
- Part of main application logic

### Background Task
- Asynchronous memory generation
- Runs independently of main flow
- Good for expensive memory operations

## Memory Storage

Use LangGraph stores for long-term memory:

```javascript
import { InMemoryStore } from "@langchain/langgraph";

const store = new InMemoryStore({
  index: { embed, dims: 2 }
});

// Store a memory
await store.put(namespace, key, value);

// Retrieve a memory
const item = await store.get(namespace, key);

// Search memories
const items = await store.search(namespace, { query: "..." });
```

## Use Cases
- Personalized assistants
- User preference learning
- Context-aware responses
- Cross-session continuity
- Knowledge accumulation
