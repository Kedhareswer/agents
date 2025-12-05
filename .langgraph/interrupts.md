# LangGraph JavaScript - Interrupts

**Source:** https://docs.langchain.com/oss/javascript/langgraph/interrupts

## Overview

Interrupts allow you to pause graph execution for human intervention. They require persistence (checkpointer) to maintain state across interruptions.

## Key Concepts

- **Checkpointing** - Saves exact graph state for later resumption
- **thread_id** - Pointer to the saved checkpoint
- **__interrupt__** - Field containing interrupt payloads

## Pause Using Interrupt

```javascript
import { interrupt } from "@langchain/langgraph";

const myNode = (state) => {
  // Pause and wait for human input
  const humanInput = interrupt("Do you approve this action?");
  return { approved: humanInput };
};
```

## Resuming Interrupts

Use `Command` to resume execution:

```javascript
import { Command } from "@langchain/langgraph";

// Initial run - hits interrupt and pauses
const config = { configurable: { thread_id: "thread-1" } };
const result = await graph.invoke({ input: "data" }, config);

// Check what was interrupted
console.log(result.__interrupt__);
// [{ value: 'Do you approve this action?', ... }]

// Resume with human's response
await graph.invoke(new Command({ resume: true }), config);
```

## Important Rules

- Use the **same thread ID** when resuming
- The value passed to `Command(resume=...)` becomes the return value of `interrupt()`
- The node **restarts from the beginning** when resumed
- Resume values must be **JSON-serializable**

## Common Patterns

### 1. Approve or Reject
Pause for approval before critical actions.

### 2. Review and Edit State
Let humans modify LLM outputs or tool calls.

### 3. Interrupts in Tools
Pause during tool execution for review.

### 4. Validating Human Input
Ensure human input meets requirements before proceeding.

## Rules of Interrupts

### Do NOT:
- Wrap interrupt calls in try/catch
- Reorder interrupt calls within a node
- Return complex values in interrupt calls

### DO:
- Make side effects before interrupt idempotent
- Use simple, serializable interrupt payloads

## Using with Subgraphs

Interrupts work with subgraphs called as functions.

## Debugging with Interrupts

### Using LangGraph Studio
Visual debugging with interrupt inspection.

## Use Cases
- Approval workflows (API calls, payments)
- Content review before publishing
- Tool call verification
- Human feedback collection
- Compliance checkpoints
