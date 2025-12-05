# LangChain JavaScript - Multi-Agent

**Source:** https://docs.langchain.com/oss/javascript/langchain/multi-agent

## Overview

Multi-agent systems break complex applications into multiple specialized agents that work together to solve problems. Instead of relying on a single agent, multi-agent architectures compose smaller, focused agents into coordinated workflows.

## When to Use Multi-Agent

- A single agent has too many tools and makes poor decisions
- Context or memory grows too large for one agent
- Tasks require specialization (planner, researcher, math expert)

## Multi-Agent Patterns

### 1. Tool Calling Pattern
Subagents are wrapped as tools for a controller agent:

1. Controller receives input and decides which tool (subagent) to call
2. Tool agent runs its task based on controller's instructions
3. Tool agent returns results to controller
4. Controller decides next step or finishes

### 2. Handoffs Pattern
Agents pass control directly to each other (coming soon).

## Tutorial: Build a Supervisor Agent

The supervisor pattern uses a central supervisor agent to coordinate specialized worker agents:

- Creating specialized sub-agents for different domains (calendar, email)
- Wrapping sub-agents as tools for centralized orchestration
- Adding human-in-the-loop review for sensitive actions

## Choosing a Pattern

Consider:
- Task complexity
- Required specialization
- Control flow needs
- Error handling requirements

## Customizing Agent Context

Control what each agent sees:
- Which parts of conversation/state are passed
- Specialized prompts per agent
- Inclusion/exclusion of intermediate reasoning
- Custom input/output formats

## Tool Calling Implementation

### Control Input to Subagent
Customize what information the subagent receives.

### Control Output from Subagent
Format and filter subagent responses.

## Use Cases
- Complex research tasks
- Multi-domain assistants
- Workflow automation
- Specialized expert systems
- Collaborative problem solving
