# LangChain JavaScript - Models

**Source:** https://docs.langchain.com/oss/javascript/langchain/models

## Overview

Models are the core of LangChain - Large Language Models (LLMs) that power agents and applications. LangChain provides standard model interfaces for many provider integrations.

## Key Capabilities

1. **Tool Calling** - Call external tools (database queries, API calls) and use results in responses
2. **Structured Output** - Constrain model responses to follow defined formats
3. **Multimodality** - Process and return data other than text (images, audio, video)
4. **Reasoning** - Perform multi-step reasoning to arrive at conclusions

## Basic Usage

### Initialize a Model
```javascript
import { ChatOpenAI } from "@langchain/openai";
const model = new ChatOpenAI({ model: "gpt-4o" });
```

### Key Methods
- **Invoke** - Single request/response
- **Stream** - Stream tokens as they're generated
- **Batch** - Process multiple requests

## Tool Calling

Bind tools to models using `bindTools`:

```javascript
import { tool } from "langchain";
import * as z from "zod";
import { ChatOpenAI } from "@langchain/openai";

const getWeather = tool(
  (input) => `It's sunny in ${input.location}.`,
  {
    name: "get_weather",
    description: "Get the weather at a location.",
    schema: z.object({
      location: z.string().describe("The location to get the weather for"),
    }),
  },
);

const model = new ChatOpenAI({ model: "gpt-4o" });
const modelWithTools = model.bindTools([getWeather]);
```

## Structured Output

Force models to return structured data using schemas.

## Advanced Topics

- **Model Profiles** - Work around model capabilities dynamically
- **Multimodal** - Handle images, audio, video
- **Reasoning** - Multi-step reasoning capabilities
- **Local Models** - Run models locally
- **Prompt Caching** - Cache repetitive prompts
- **Token Usage** - Track and manage token consumption

## Supported Providers
- OpenAI (ChatOpenAI)
- Anthropic (ChatAnthropic)
- Google (Gemini)
- And many more

## Use Cases
- Text generation and classification
- Data extraction
- Conversational AI
- Autonomous agents
