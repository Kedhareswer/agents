# LangChain JavaScript - Context Engineering

**Source:** https://docs.langchain.com/oss/javascript/langchain/context-engineering

## Overview

Context engineering is providing the right information and tools in the right format so the LLM can accomplish a task. This is the **number one job of AI Engineers** and the key to building reliable agents.

## Why Do Agents Fail?

1. The underlying LLM is not capable enough
2. The "right" context was not passed to the LLM

The lack of "right" context is the **number one blocker** for more reliable agents.

## The Agent Loop

1. **Model Call** - Calls the LLM with a prompt and available tools, returns either a response or a request to execute tools
2. **Tool Execution** - Executes the tools that the LLM requested, returns tool results

## What You Can Control

### 1. Model Context
What the model sees when making decisions:
- **System Prompt** - Instructions and behavior guidelines
- **Messages** - Conversation history
- **Tools** - Available actions
- **Model** - Which LLM to use
- **Response Format** - Output structure constraints

### 2. Tool Context
Information available during tool execution:
- **Reads** - Data the tool can access
- **Writes** - Data the tool can modify

### 3. Life-cycle Context
Context that changes throughout agent execution:
- Dynamic prompts
- Conversation summarization
- State management

## Persistent Context

### Data Sources
External data that persists across conversations:
- Databases
- Knowledge bases
- User preferences

### How It Works
Middleware and tools can read/write persistent context.

## Example: Summarization

Use summarization middleware to compress long conversations while maintaining essential context.

## Best Practices

- Start with clear system prompts
- Provide relevant tools for the task
- Manage conversation length
- Use structured output when appropriate
- Test with various inputs

## Related Resources

- Middleware documentation
- Memory management
- Tool design

## Use Cases
- Building reliable AI assistants
- Optimizing agent performance
- Reducing hallucinations
- Managing token costs
