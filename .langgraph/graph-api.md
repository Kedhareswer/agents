# LangGraph JavaScript - Graph API

**Source:** https://docs.langchain.com/oss/javascript/langgraph/graph-api

## Overview

The Graph API models agent workflows as graphs with three key components: State, Nodes, and Edges.

## Core Components

### 1. State
A shared data structure representing the current snapshot of your application. Typically defined using a shared state schema with Zod.

```javascript
import * as z from "zod";

const State = z.object({
  input: z.string(),
  results: z.string(),
});
```

### 2. Nodes
Functions that encode the logic of your agents. They receive current state and return updated state.

```javascript
import { StateGraph } from "@langchain/langgraph";

const builder = new StateGraph(State)
  .addNode("myNode", (state, config) => {
    console.log("In node: ", config?.configurable?.user_id);
    return { results: `Hello, ${state.input}!` };
  });
```

**Node Parameters:**
- `state` - The current graph state
- `config` - RunnableConfig with thread_id, tags, and tracing info

### 3. Edges
Functions that determine which Node to execute next:

- **Normal Edges** - Go directly from one node to the next
- **Conditional Edges** - Call a function to determine next node(s)
- **Entry Point** - Which node to call first
- **Conditional Entry Point** - Function to determine first node(s)

## StateGraph

Create graphs using `StateGraph`:

```javascript
import { StateGraph, START, END } from "@langchain/langgraph";

const graph = new StateGraph(State)
  .addNode("nodeA", nodeAFunction)
  .addNode("nodeB", nodeBFunction)
  .addEdge(START, "nodeA")
  .addEdge("nodeA", "nodeB")
  .addEdge("nodeB", END)
  .compile();
```

## Reducers

Reducers manage how state updates are combined. Use `operator.add` to append to arrays:

```javascript
import { Annotation } from "@langchain/langgraph";

const MessagesAnnotation = Annotation.Root({
  messages: Annotation<Message[]>({
    reducer: (current, update) => [...current, ...update],
  }),
});
```

## Special Nodes

- **START** - Entry point of the graph
- **END** - Terminal node

## Command

Use `Command` for advanced control flow:
- Navigate to nodes in parent graphs
- Use inside tools
- Human-in-the-loop patterns

## Runtime Context

Access configuration and recursion limits during execution.

## Visualization

The Graph API supports visual representation for debugging and understanding workflows.

## Use Cases
- Complex agent workflows
- Multi-step processes
- Conditional branching
- State management
- Workflow orchestration
