# LangGraph JavaScript - Persistence

**Source:** https://docs.langchain.com/oss/javascript/langgraph/persistence

## Overview

LangGraph has a built-in persistence layer implemented through checkpointers. When you compile a graph with a checkpointer, it saves a checkpoint of the graph state at every super-step.

## Key Concepts

### Threads
Checkpoints are saved to a thread, which can be accessed after graph execution. Threads enable:
- Resuming conversations
- Maintaining state across invocations
- Multi-turn interactions

### Checkpoints
Snapshots of graph state saved at each super-step.

## Working with Checkpoints

### Get State
Retrieve the current state of a thread.

### Get State History
Access the history of state changes.

### Replay
Re-execute from a previous checkpoint.

### Update State
Modify the state of a thread.

## Memory Store

For long-term memory beyond thread scope:

### Basic Usage
```javascript
import { InMemoryStore } from "@langchain/langgraph";

const store = new InMemoryStore({ index: { embed, dims: 2 } });
```

### Semantic Search
Search memories using vector similarity.

### Using in LangGraph
Access the store within nodes and tools.

## Checkpointer Libraries

### Checkpointer Interface
Standard interface for all checkpointers.

### Serializer
Handles serialization of state data.

## Available Checkpointers

- **MemorySaver** - In-memory (development)
- **PostgresSaver** - PostgreSQL-backed
- **SQLiteSaver** - SQLite-backed
- **MongoDBSaver** - MongoDB-backed

## Capabilities Enabled by Persistence

### 1. Human-in-the-Loop
Pause execution for human review and resume later.

### 2. Memory
Maintain conversation context and user data.

### 3. Time Travel
Navigate to and replay from any previous state.

### 4. Fault-tolerance
Resume from last checkpoint after failures.

#### Pending Writes
Handle incomplete operations gracefully.

## Use Cases
- Conversational AI with memory
- Long-running workflows
- Debugging and testing
- Audit trails
- Error recovery
