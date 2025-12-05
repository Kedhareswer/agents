# LangChain JavaScript - Streaming

**Source:** https://docs.langchain.com/oss/javascript/langchain/streaming

## Overview

Streaming allows real-time output from agents and models. LangChain supports multiple streaming modes for different use cases.

## Streaming Modes

1. **Stream Agent Progress** (`updates`) - Get state updates after each agent step
2. **Stream LLM Tokens** (`messages`) - Stream language model tokens as they're generated
3. **Stream Custom Updates** (`custom`) - Emit user-defined signals (e.g., "Fetched 10/100 records")
4. **Stream Multiple Modes** - Combine different streaming modes

## Agent Progress Streaming

Use `streamMode: "updates"` to get step-by-step updates:

```javascript
for await (const chunk of await agent.stream(
  { messages: [{ role: "user", content: "what is the weather in sf" }] },
  { streamMode: "updates" }
)) {
  const [step, content] = Object.entries(chunk)[0];
  console.log(`step: ${step}`);
  console.log(`content: ${JSON.stringify(content, null, 2)}`);
}
```

### Output Includes:
- **LLM node**: AIMessage with tool call requests
- **Tool node**: ToolMessage with execution results
- **LLM node**: Final AI response

## LLM Token Streaming

Use `streamMode: "messages"` for token-by-token output:

```javascript
for await (const [token, metadata] of await agent.stream(
  { messages: [{ role: "user", content: "what is the weather in sf" }] },
  { streamMode: "messages" }
)) {
  console.log(`node: ${metadata.langgraph_node}`);
  console.log(`content: ${JSON.stringify(token.contentBlocks, null, 2)}`);
}
```

## Custom Updates

Use `writer` to emit custom streaming data from tools:

```javascript
const getWeather = tool(
  async (input, config) => {
    config.writer?.(`Looking up data for city: ${input.city}`);
    // ... fetch city data
    config.writer?.(`Acquired data for city: ${input.city}`);
    return `It's always sunny in ${input.city}!`;
  },
  {
    name: "get_weather",
    description: "Get weather for a given city.",
    schema: z.object({ city: z.string() }),
  }
);
```

## Disable Streaming

Streaming can be disabled when not needed.

## Use Cases
- Real-time chat interfaces
- Progress indicators for long operations
- Live data updates
- Interactive user experiences
