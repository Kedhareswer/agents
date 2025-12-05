# LangChain JavaScript - Guardrails

**Source:** https://docs.langchain.com/oss/javascript/langchain/guardrails

## Overview

Guardrails implement safety checks and content filtering for agents. They help ensure agents behave safely and comply with requirements.

## Key Use Cases

- **Preventing PII leakage** - Detect and block personal information
- **Prompt injection detection** - Block malicious prompt attacks
- **Content filtering** - Block inappropriate or harmful content
- **Business rules** - Enforce compliance requirements
- **Output validation** - Ensure quality and accuracy

## Implementation

Guardrails are implemented through middleware.

## Built-in Guardrails

### PII Detection
Automatically detect and handle personally identifiable information in inputs and outputs.

### Human-in-the-loop
Require human approval for sensitive actions before execution.

## Custom Guardrails

Create custom middleware for sophisticated guardrails:

### Before Agent Guardrails
Run checks before the agent processes input:
- Input validation
- Content screening
- Permission checks

### After Agent Guardrails
Run checks on agent output:
- Output validation
- Content filtering
- Compliance verification

### Combine Multiple Guardrails
Layer multiple guardrails for comprehensive protection.

## Model-based Guardrails

Use LLMs to evaluate content for safety and compliance.

## Best Practices

- Layer multiple guardrails for defense in depth
- Test guardrails thoroughly with edge cases
- Log guardrail triggers for monitoring
- Balance safety with user experience

## Use Cases
- Enterprise compliance
- Healthcare data protection
- Financial services regulations
- Content moderation
- Child safety
