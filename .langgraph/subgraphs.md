# LangGraph JavaScript - Subgraphs

**Source:** https://docs.langchain.com/oss/javascript/langgraph/use-subgraphs

## Overview

Subgraphs allow you to compose graphs within graphs. A subgraph is a graph that is used as a node within another (parent) graph.

## Use Cases

1. **Multi-agent Systems** - Coordinate multiple specialized agents
2. **Reusable Components** - Share node sets across multiple graphs
3. **Distributed Development** - Teams work on different parts independently

## Two Approaches

### 1. Invoke a Graph from a Node
Subgraphs are called from inside a node in the parent graph. Can have completely different schemas.

### 2. Add a Graph as a Node
Subgraph is added directly as a node and shares state keys with the parent.

## Invoke a Graph from a Node

```javascript
const subgraph = new StateGraph(SubgraphState)
  .addNode("process", processFunction)
  .compile();

const parentGraph = new StateGraph(ParentState)
  .addNode("callSubgraph", async (state) => {
    // Transform state for subgraph
    const subgraphInput = { ... };
    const result = await subgraph.invoke(subgraphInput);
    // Transform result back
    return { ... };
  })
  .compile();
```

## Add a Graph as a Node

```javascript
const subgraph = new StateGraph(SharedState)
  .addNode("step1", step1Function)
  .compile();

const parentGraph = new StateGraph(SharedState)
  .addNode("subgraph", subgraph)  // Add compiled graph directly
  .addEdge(START, "subgraph")
  .compile();
```

## Add Persistence

Subgraphs can have their own checkpointers or share with parent.

## View Subgraph State

Inspect the state of nested subgraphs during execution.

## Stream Subgraph Outputs

Include subgraph outputs in streaming:

```javascript
for await (const chunk of await graph.stream(input, {
  streamMode: "updates",
  subgraphs: true,  // Include subgraph updates
})) {
  console.log(chunk);
}
```

## Best Practices

- Define clear interfaces (input/output schemas)
- Keep subgraphs focused on specific tasks
- Consider state transformation at boundaries
- Use persistence for long-running subgraphs

## Use Cases
- Modular agent architectures
- Team-based development
- Reusable workflow components
- Complex multi-step processes
- Hierarchical agent systems
