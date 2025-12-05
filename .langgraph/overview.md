# LangGraph JavaScript - Overview

**Source:** https://docs.langchain.com/oss/javascript/langgraph/overview

## Overview

LangGraph is a low-level agent orchestration framework and runtime for building complex, stateful workflows. It's designed for advanced needs requiring deterministic and agentic workflows, heavy customization, and carefully controlled latency.

## Installation

```bash
npm install @langchain/langgraph @langchain/core
```

## Basic Example

```javascript
import { MessagesAnnotation, StateGraph, START, END } from "@langchain/langgraph";

const mockLlm = (state) => {
  return { messages: [{ role: "ai", content: "hello world" }] };
};

const graph = new StateGraph(MessagesAnnotation)
  .addNode("mock_llm", mockLlm)
  .addEdge(START, "mock_llm")
  .addEdge("mock_llm", END)
  .compile();

await graph.invoke({ messages: [{ role: "user", content: "hi!" }] });
```

## Core Benefits

1. **Durable Execution** - Build agents that persist through failures and can run for extended periods, resuming from where they left off

2. **Human-in-the-Loop** - Incorporate human oversight by inspecting and modifying agent state at any point

3. **Comprehensive Memory** - Create stateful agents with both short-term working memory and long-term memory across sessions

4. **Debugging with LangSmith** - Deep visibility into complex agent behavior with visualization tools

5. **Production-ready Deployment** - Scalable infrastructure for stateful, long-running workflows

## LangGraph Ecosystem

- **LangSmith** - Trace requests, evaluate outputs, monitor deployments
- **LangGraph Platform** - Deploy and scale agents with purpose-built deployment
- **LangChain** - Provides integrations and composable components

## When to Use

- Advanced agent orchestration needs
- Combination of deterministic and agentic workflows
- Heavy customization requirements
- Carefully controlled latency
- Complex multi-step processes

## Use Cases
- Complex workflow automation
- Multi-agent systems
- Long-running processes
- Stateful applications
- Production AI systems
