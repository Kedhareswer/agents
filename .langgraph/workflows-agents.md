# LangGraph JavaScript - Workflows and Agents

**Source:** https://docs.langchain.com/oss/javascript/langgraph/workflows-agents

## Overview

LangGraph supports both workflows and agents:
- **Workflows** - Predetermined code paths designed to operate in a certain order
- **Agents** - Dynamic systems that define their own processes and tool usage

## LLMs and Augmentations

Workflows and agentic systems are based on LLMs with various augmentations:
- Tool calling
- Structured outputs
- Short-term memory

## Workflow Patterns

### 1. Prompt Chaining
Sequential processing through multiple LLM calls.

### 2. Parallelization
Execute multiple operations concurrently.

### 3. Routing
Direct flow based on conditions or LLM decisions.

### 4. Orchestrator-Worker
Central orchestrator delegates to specialized workers.

```javascript
// Creating workers in LangGraph
const worker = new StateGraph(WorkerState)
  .addNode("process", processFunction)
  .compile();
```

### 5. Evaluator-Optimizer
Iterative improvement through evaluation and optimization loops.

## Agents

Agents use tools to accomplish tasks dynamically:

```javascript
import { tool } from "@langchain/core/tools";
import * as z from "zod";

const multiply = tool(
  ({ a, b }) => a * b,
  {
    name: "multiply",
    description: "Multiply two numbers together",
    schema: z.object({
      a: z.number().describe("first number"),
      b: z.number().describe("second number"),
    }),
  }
);

const tools = [add, multiply, divide];
const llmWithTools = llm.bindTools(tools);
```

### Agent Graph Structure

```javascript
import { MessagesAnnotation, StateGraph } from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";

const agentBuilder = new StateGraph(MessagesAnnotation)
  .addNode("llmCall", llmCall)
  .addNode("toolNode", new ToolNode(tools))
  .addEdge("__start__", "llmCall")
  .addConditionalEdges("llmCall", shouldContinue, ["toolNode", "__end__"])
  .addEdge("toolNode", "llmCall")
  .compile();
```

## Benefits of LangGraph

- **Persistence** - State survives across invocations
- **Streaming** - Real-time output
- **Debugging** - Visual tracing
- **Deployment** - Production-ready infrastructure

## Use Cases
- Customer support automation
- Research assistants
- Data processing pipelines
- Multi-step task automation
- Decision-making systems
