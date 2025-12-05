# Deep Agents JavaScript - Overview

**Source:** https://docs.langchain.com/oss/javascript/deepagents/overview

## Overview

Deep Agents are advanced AI agents that can plan, use subagents, and leverage file systems for complex tasks. Built on LangGraph and inspired by applications like Claude Code, Deep Research, and Manus.

## Installation

```bash
npm install deepagents
```

## When to Use Deep Agents

- Handle complex, multi-step tasks requiring planning and decomposition
- Manage large amounts of context through file system tools
- Delegate work to specialized subagents for context isolation
- Persist memory across conversations and threads

For simpler use cases, consider using `createAgent` from LangChain.

## Core Capabilities

### 1. Planning and Task Decomposition
Use `write_todos` tool to break down complex tasks into manageable steps.

### 2. Context Management
File system tools for managing large contexts:
- `ls` - List files in the filesystem
- `read_file` - Read file contents
- `write_file` - Write new files
- `edit_file` - Edit existing files

### 3. Subagent Spawning
Use `task` tool to delegate work to specialized subagents with isolated context.

## Relationship to LangChain Ecosystem

- **LangGraph** - Provides underlying graph execution and state management
- **LangChain** - Tools and model integrations work seamlessly
- **LangSmith** - Observability, evaluation, and deployment

## Getting Started

### Quickstart
Build your first deep agent with planning, file system tools, and subagent capabilities.

### Customization
Learn about customization options for models, prompts, and tools.

### Middleware
Understand the middleware architecture that powers deep agents.

## Use Cases
- Research agents
- Code generation and analysis
- Document processing
- Complex workflow automation
- Multi-domain assistants
