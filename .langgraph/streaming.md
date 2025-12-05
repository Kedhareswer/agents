# LangGraph JavaScript - Streaming

**Source:** https://docs.langchain.com/oss/javascript/langgraph/streaming

## Overview

LangGraph implements a streaming system to surface real-time updates. Streaming is crucial for enhancing responsiveness and user experience, especially for long-running operations.

## Supported Stream Modes

| Mode | Description |
|------|-------------|
| `values` | Full state after each step |
| `updates` | State deltas after each step |
| `messages` | LLM tokens + metadata |
| `custom` | Arbitrary user data |
| `debug` | Detailed traces |

## Basic Usage

```javascript
for await (const chunk of await graph.stream(inputs, {
  streamMode: "updates",
})) {
  console.log(chunk);
}
```

## Stream Graph State

### Updates Mode
Streams only the changes to state:

```javascript
import { StateGraph, START, END } from "@langchain/langgraph";
import * as z from "zod";

const State = z.object({
  topic: z.string(),
  joke: z.string(),
});

const graph = new StateGraph(State)
  .addNode("refineTopic", (state) => {
    return { topic: state.topic + " and cats" };
  })
  .addNode("generateJoke", (state) => {
    return { joke: `This is a joke about ${state.topic}` };
  })
  .addEdge(START, "refineTopic")
  .addEdge("refineTopic", "generateJoke")
  .addEdge("generateJoke", END)
  .compile();

for await (const chunk of await graph.stream(
  { topic: "ice cream" },
  { streamMode: "updates" }
)) {
  console.log(chunk);
}
// Output:
// {'refineTopic': {'topic': 'ice cream and cats'}}
// {'generateJoke': {'joke': 'This is a joke about ice cream and cats'}}
```

### Values Mode
Streams the full state after each step.

## Stream Multiple Modes

Combine multiple streaming modes:

```javascript
for await (const [mode, chunk] of await graph.stream(inputs, {
  streamMode: ["updates", "custom"],
})) {
  console.log(mode, chunk);
}
```

## Stream Subgraph Outputs

Include outputs from nested subgraphs.

### Debugging
Use streaming for debugging complex graphs.

## Stream LLM Tokens

Capture token streams from anywhere in the graph:
- Inside nodes
- Subgraphs
- Tools

## Stream Custom Data

Send custom updates from tool functions:

```javascript
const myTool = tool(
  async (input, config) => {
    config.writer?.("Processing started...");
    // ... do work
    config.writer?.("Processing complete!");
    return result;
  },
  { name: "my_tool", ... }
);
```

## Use with Any LLM

Stream from any LLM, not just LangChain integrations.

## Disable Streaming

Disable streaming for specific chat models when needed.

## Use Cases
- Real-time chat interfaces
- Progress indicators
- Live dashboards
- Interactive debugging
- Long-running task monitoring
