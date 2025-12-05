# LangChain JavaScript - Human-in-the-Loop

**Source:** https://docs.langchain.com/oss/javascript/langchain/human-in-the-loop

## Overview

Human-in-the-loop (HITL) allows agents to pause execution and request human approval, edits, or rejection before proceeding with sensitive actions.

## Requirements

- **Middleware** - Use built-in HITL middleware
- **Interrupt** - LangGraph's interrupt function
- **Persistence Layer** - Required to maintain state across interruptions

## Decision Types

- **Approve** - Allow the action to proceed
- **Edit** - Modify the action before proceeding
- **Reject** - Block the action entirely

## Configuring Interrupts

Set up which tools or actions require human approval.

## Responding to Interrupts

When an interrupt occurs:
1. Agent pauses execution
2. Human reviews the pending action
3. Human provides a decision (approve/edit/reject)
4. Agent resumes based on the decision

## Decision Types in Detail

### Approve
The action proceeds as originally planned.

### Edit
The human modifies the action parameters before execution.

### Reject
The action is cancelled and the agent receives feedback.

## Execution Lifecycle

1. Agent decides to call a tool
2. HITL middleware intercepts the call
3. Execution pauses, waiting for human input
4. Human provides decision
5. Agent resumes or handles rejection

## Custom HITL Logic

Build custom human-in-the-loop workflows for specific requirements.

## Best Practices

- Use HITL for high-risk actions (payments, deletions, external communications)
- Provide clear context to human reviewers
- Handle rejections gracefully
- Log all HITL decisions for auditing

## Use Cases
- Financial transactions
- Email/message sending
- Data modifications
- External API calls with side effects
- Compliance-sensitive operations
