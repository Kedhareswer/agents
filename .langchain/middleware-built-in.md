# LangChain JavaScript - Built-in Middleware

**Source:** https://docs.langchain.com/oss/javascript/langchain/middleware/built-in

## Overview

LangChain provides prebuilt middleware for common agent use cases, saving development time and ensuring best practices.

## Provider-Agnostic Middleware

### 1. Summarization
Automatically summarize long conversations to manage context window.

### 2. Human-in-the-loop
Require human approval for sensitive actions.
- **Note:** Requires a checkpointer to maintain state across interruptions

### 3. Model Call Limit
Limit the number of model calls to prevent infinite loops or excessive costs.

### 4. Tool Call Limit
Restrict the number of tool executions per agent run.

### 5. Model Fallback
Automatically switch to backup models when primary fails.

### 6. PII Detection
Detect and handle personally identifiable information:
- Built-in detectors for common PII types
- Custom detector functions: `(content: string) => PIIMatch[]`

### 7. To-do List
Equip agents with task planning and tracking for complex multi-step tasks:
- Complex multi-step tasks requiring coordination
- Progress tracking
- Task dependencies

### 8. LLM Tool Selector
Select relevant tools at runtime to improve performance and reduce confusion.

### 9. Tool Retry
Automatically retry failed tool calls with configurable:
- Retry count
- Backoff strategy
- `initialDelayMs * (backoffFactor ** retryNumber)` delay calculation

### 10. Model Retry
Retry failed model calls with exponential backoff.

### 11. LLM Tool Emulator
Emulate tool behavior for testing and development.

### 12. Context Editing
Modify context before model calls.

## Provider-Specific Middleware

### Anthropic
- Prompt caching for cost reduction

### OpenAI
- Provider-specific optimizations

## Best Practices

- Use built-in middleware when possible
- Consider execution order - place critical middleware first
- Unit test middleware independently before integrating

## Use Cases
- Production-ready agent deployments
- Cost optimization
- Safety and compliance
- Error resilience
