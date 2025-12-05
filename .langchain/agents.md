# LangChain JavaScript - Agents

**Source:** https://docs.langchain.com/oss/javascript/langchain/agents

## Overview

Agents are LLM-powered systems that run tools in a loop to achieve a goal. They are created using `createAgent()` and are built on top of LangGraph for durable execution, streaming, human-in-the-loop, and persistence.

## Core Components

### Model
- The LLM that powers the agent's decision-making
- Can be dynamically specified when creating an agent

### Tools
- Components that agents call to perform actions
- Extend model capabilities beyond text generation
- Interface with external systems like APIs, databases, or file systems

### System Prompt
- Defines the agent's behavior and context for interactions

## Invocation

Agents are invoked with a sequence of messages:

```javascript
await agent.invoke({
  messages: [{ role: "user", content: "What's the weather in San Francisco?" }],
});
```

## Advanced Concepts

### Structured Output
- Constrain agent responses to follow defined formats

### Memory
- Short-term memory for conversation tracking
- Long-term memory for persistent storage

### Streaming
- Stream agent progress and LLM tokens in real-time

### Middleware
Middleware allows you to:
- Process state before the model is called (e.g., message trimming, context injection)
- Modify or validate the model's response (e.g., guardrails, content filtering)
- Handle tool execution errors with custom logic
- Implement dynamic model selection based on state or context
- Add custom logging, monitoring, or analytics

Key hooks: `beforeModel`, `afterModel`, `wrapToolCall`

## Use Cases
- Building autonomous AI assistants
- Creating chatbots with tool access
- Automating complex multi-step workflows
- Building AI-powered applications with external integrations
