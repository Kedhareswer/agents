# Deep Agents JavaScript - Human-in-the-Loop

**Source:** https://docs.langchain.com/oss/javascript/deepagents/human-in-the-loop

## Overview

Deep agents support human-in-the-loop workflows through LangGraph's interrupt capabilities. Configure which tools require approval using the `interrupt_on` parameter.

## Configuration

The `interrupt_on` parameter accepts a dictionary mapping tool names to interrupt configurations:

```javascript
import { createDeepAgent } from "deepagents";

const agent = createDeepAgent({
  tools: [sensitiveAction, normalAction],
  interrupt_on: {
    sensitive_action: {
      // Interrupt configuration
    },
  },
});
```

## Interrupt Types

### Before Execution
Pause before the tool runs for approval.

### After Execution
Pause after the tool runs for review.

## Workflow

1. Agent decides to call a tool marked for interruption
2. Execution pauses
3. Human reviews the pending action
4. Human approves, edits, or rejects
5. Agent continues or handles rejection

## Use Cases
- Sensitive data operations
- External API calls with side effects
- Financial transactions
- Content publishing
- Compliance-critical actions

## Best Practices

- Only interrupt on truly sensitive operations
- Provide clear context for human reviewers
- Handle rejections gracefully
- Log all human decisions for auditing
