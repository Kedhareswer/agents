# LangGraph JavaScript - Functional API

**Source:** https://docs.langchain.com/oss/javascript/langgraph/functional-api

## Overview

The Functional API adds LangGraph's key features — persistence, memory, human-in-the-loop, and streaming — to your applications with minimal changes to existing code. It uses standard language primitives (`if`, `for`) for branching and looping.

## Key Concepts

### Entrypoint
Encapsulates workflow logic and manages execution flow, including handling long-running tasks and interrupts.

### Task
Represents a discrete unit of work (API call, data processing) that can be executed asynchronously within an entrypoint. Returns a future-like object.

## Functional API vs. Graph API

| Feature | Functional API | Graph API |
|---------|---------------|-----------|
| **Control Flow** | Standard JS constructs | Graph structure required |
| **Code Volume** | Less code needed | More explicit |
| **Short-term Memory** | Scoped to function | Requires State + reducers |
| **Checkpointing** | Results saved to existing checkpoint | New checkpoint per superstep |
| **Visualization** | Not supported (dynamic) | Easy graph visualization |

## Example

```javascript
import { entrypoint, MemorySaver } from "@langchain/langgraph";

const checkpointer = new MemorySaver();

const myWorkflow = entrypoint(
  { checkpointer },
  async (input) => {
    // Your workflow logic here
    // Can use if/for/while naturally
    return result;
  }
);
```

## Entrypoint Features

### Definition
Define the main workflow function.

### Executing
Run the workflow with inputs.

### Resuming
Continue from where the workflow paused.

### Short-term Memory
State is scoped to the function, not shared across functions.

## Task Features

### Definition
Define discrete units of work.

### Execution
Tasks run asynchronously and their results are checkpointed.

## When to Use a Task

- API calls
- Data processing steps
- Any operation that should be checkpointed

## Best Practices

### Serialization
Ensure inputs/outputs are JSON-serializable.

### Determinism
Keep control flow deterministic for reliable replays.

### Idempotency
Design operations to be safely re-executable.

## Common Pitfalls

### Handling Side Effects
Be careful with side effects that shouldn't repeat on replay.

### Non-deterministic Control Flow
Avoid random or time-based branching.

## Use Cases
- Integrating LangGraph into existing codebases
- Simple workflows with standard control flow
- Quick prototyping
- Minimal refactoring scenarios
