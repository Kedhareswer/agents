# AI Agent Architecture

## Overview

The Data Scientist Copilot uses a multi-agent architecture powered by **LangChain**, **LangGraph**, and **Google Gemini**. The system consists of two primary agents:

1. **EDA Workflow Agent** - Automated exploratory data analysis using LangGraph state machines
2. **Chat Agent** - Interactive Q&A and visualization generation using ReAct pattern

---

## Agent Architecture Diagram

```mermaid
graph TB
    subgraph "User Interface"
        UI[Next.js Frontend]
    end
    
    subgraph "API Layer"
        UPLOAD[/api/upload]
        CHAT[/api/chat]
        DATASET[/api/datasets/id]
    end
    
    subgraph "Agent System"
        EDA[EDA Workflow Agent<br/>LangGraph]
        CHAT_AGENT[Chat Agent<br/>ReAct Pattern]
        
        subgraph "Tools"
            T1[get_dataset_info]
            T2[get_column_stats]
            T3[generate_plot]
            T4[recommend_next_steps]
        end
    end
    
    subgraph "Data Layer"
        DB[(Neon Postgres)]
        PROFILER[Data Profiler]
    end
    
    subgraph "LLM"
        GEMINI[Google Gemini 1.5 Flash]
    end
    
    UI -->|Upload CSV| UPLOAD
    UI -->|Send Message| CHAT
    UI -->|Fetch Data| DATASET
    
    UPLOAD -->|Trigger| EDA
    CHAT -->|Invoke| CHAT_AGENT
    
    EDA -->|Query| GEMINI
    EDA -->|Process Data| PROFILER
    EDA -->|Save Results| DB
    
    CHAT_AGENT -->|Query| GEMINI
    CHAT_AGENT -->|Use| T1
    CHAT_AGENT -->|Use| T2
    CHAT_AGENT -->|Use| T3
    CHAT_AGENT -->|Use| T4
    
    T1 --> DB
    T2 --> DB
    T2 --> PROFILER
    T3 --> DB
    T3 --> PROFILER
    T4 --> DB
    
    DATASET --> DB

    style EDA fill:#e1f5ff
    style CHAT_AGENT fill:#fff4e1
    style GEMINI fill:#fce4ec
```

---

## 1. EDA Workflow Agent

### Purpose
Automatically performs comprehensive exploratory data analysis on uploaded CSV files using a deterministic multi-step workflow.

### Architecture Pattern
**LangGraph State Machine** - Sequential node execution with state management

### Implementation
Location: `lib/agents/eda-graph.ts`

### State Schema

```typescript
{
  datasetId: string,           // UUID of the dataset
  data: any[],                 // Raw CSV data
  columns: string[],           // Column names
  profiler: DataProfiler | null, // Data profiler instance
  summary: EdaSummary | null,  // Computed EDA results
  textSummary: string,         // AI-generated narrative
  error: string | null         // Error tracking
}
```

### Workflow Sequence

```mermaid
stateDiagram-v2
    [*] --> LoadDataset
    LoadDataset --> ComputeStats: Data loaded
    LoadDataset --> [*]: Error
    
    ComputeStats --> GeneratePlots: Stats computed
    ComputeStats --> [*]: Error
    
    GeneratePlots --> GenerateSummary: Plots created
    GeneratePlots --> [*]: Error
    
    GenerateSummary --> SaveResults: Summary generated
    GenerateSummary --> SaveResults: Summary failed (continue)
    
    SaveResults --> [*]: Success
    SaveResults --> [*]: Error
```

### Node Descriptions

| Node | Function | Input | Output | LLM Used? |
|------|----------|-------|--------|-----------|
| **load_dataset** | Fetches dataset from database, initializes DataProfiler | `datasetId` | `data`, `columns`, `profiler` | ❌ No |
| **compute_stats** | Calculates statistics, correlations, data quality metrics | `profiler`, `data` | `summary` (partial) | ❌ No |
| **generate_plots** | Creates default visualizations (histogram, bar, scatter) | `summary`, `data` | `summary.plots` | ❌ No |
| **generate_summary** | Uses Gemini to create narrative EDA report | `summary` | `textSummary` | ✅ Yes |
| **save_results** | Persists EDA results to database, updates dataset status | `summary`, `textSummary` | Database update | ❌ No |

### Data Flow

```mermaid
sequenceDiagram
    participant User
    participant API as Upload API
    participant Graph as EDA Graph
    participant DB as Database
    participant Profiler
    participant LLM as Gemini

    User->>API: POST /api/upload (CSV file)
    API->>DB: Insert dataset record
    API-->>User: 202 Accepted (datasetId)
    
    API->>Graph: Trigger runEda(datasetId)
    
    Graph->>DB: Load dataset + sample
    DB-->>Graph: Dataset JSON
    
    Graph->>Profiler: Initialize with data
    Profiler-->>Graph: Column types, basic info
    
    Graph->>Profiler: Compute stats + correlations
    Profiler-->>Graph: Statistics object
    
    Graph->>Graph: Generate default plots
    
    Graph->>LLM: Generate text summary
    Note over Graph,LLM: Prompt: "Analyze this dataset..."
    LLM-->>Graph: EDA narrative
    
    Graph->>DB: Save EDA results
    DB-->>Graph: Confirmation
    
    Graph->>DB: Update dataset status = "completed"
    
    Note over User,DB: User polls /api/datasets/[id] for completion
```

### Gemini Prompt Template

```
You are a senior data scientist. Analyze this dataset summary and provide a concise, professional EDA report.

Dataset Overview:
- Rows: {nRows}
- Columns: {nCols}

Columns:
{column details with types, missing %, unique values}

Statistics:
{top 5 column statistics}

Correlations:
{correlation matrix}

Provide:
1. Key observations about data quality
2. Notable patterns or distributions
3. Potential data issues to address
4. Recommended next steps for analysis

Keep it concise and actionable.
```

---

## 2. Chat Agent

### Purpose
Interactive data science mentor that answers questions, generates custom visualizations, and provides analysis recommendations.

### Architecture Pattern
**ReAct Agent** - Reasoning + Acting loop with tool integration

### Implementation
Location: `lib/agents/chat-agent.ts`

### Agent Configuration

```typescript
{
  llm: ChatGoogleGenerativeAI (Gemini 1.5 Flash),
  temperature: 0.7,
  tools: [
    get_dataset_info,
    get_column_stats,
    generate_plot,
    recommend_next_steps
  ],
  messageModifier: systemPrompt
}
```

### ReAct Loop

```mermaid
flowchart TD
    START([User Message]) --> REASON[Reasoning Phase<br/>Gemini analyzes question]
    
    REASON --> DECIDE{Needs Tool?}
    
    DECIDE -->|Yes| SELECT[Select Tool<br/>& Parameters]
    DECIDE -->|No| RESPOND[Generate Response]
    
    SELECT --> EXECUTE[Execute Tool]
    EXECUTE --> OBSERVE[Observe Result]
    
    OBSERVE --> REASON
    
    RESPOND --> END([Return Response])
    
    style REASON fill:#e3f2fd
    style EXECUTE fill:#fff3e0
    style RESPOND fill:#e8f5e9
```

### Tool Specifications

#### Tool 1: `get_dataset_info`

**Purpose:** Fetch comprehensive dataset metadata and EDA results

```typescript
Input Schema:
{
  datasetId: string  // UUID of dataset
}

Output:
{
  dataset: {
    name: string,
    rows: number,
    columns: number,
    status: string
  },
  eda: {
    summary: EdaSummary,      // Column stats, distributions
    correlations: object,     // Correlation matrix
    textSummary: string       // AI-generated narrative
  }
}
```

**When to Use:**
- User asks "What's in this dataset?"
- Need overall statistics before answering
- Initial context for conversation

---

#### Tool 2: `get_column_stats`

**Purpose:** Deep dive into a specific column's statistics

```typescript
Input Schema:
{
  datasetId: string,
  columnName: string
}

Output:
{
  info: {
    type: "numeric" | "categorical" | "datetime" | "text",
    missing: number,
    missingPercent: number,
    unique: number
  },
  numeric?: {                    // If numeric column
    mean: number,
    median: number,
    std: number,
    min: number,
    max: number,
    q25: number,
    q75: number
  },
  categorical?: {                // If categorical column
    topValues: Array<{
      value: string,
      count: number,
      percent: number
    }>,
    entropy: number
  }
}
```

**When to Use:**
- User asks about a specific column
- Need detailed distribution before visualization
- Investigating data quality issues

---

#### Tool 3: `generate_plot`

**Purpose:** Create custom visualizations on demand

```typescript
Input Schema:
{
  datasetId: string,
  plotType: "histogram" | "bar" | "scatter",
  xColumn: string,
  yColumn?: string,          // Required for scatter
  title?: string
}

Output: PlotConfig {
  id: string,
  type: string,
  title: string,
  xColumn: string,
  yColumn?: string,
  data: Array<{...}>        // Plot-specific data format
}
```

**Plot Types:**

| Type | Use Case | Data Format |
|------|----------|-------------|
| `histogram` | Distribution of numeric column | `[{ bin: string, count: number }]` |
| `bar` | Top categories in categorical column | `[{ category: string, count: number }]` |
| `scatter` | Relationship between two numeric columns | `[{ x: number, y: number }]` |

**When to Use:**
- User requests visualization: "Show me...", "Plot...", "Visualize..."
- Explaining patterns that benefit from charts
- Comparing distributions

---

#### Tool 4: `recommend_next_steps`

**Purpose:** Provide data science guidance based on analysis goals

```typescript
Input Schema:
{
  datasetId: string,
  goal: string              // e.g., "predict churn", "segment customers"
}

Output:
{
  context: {
    nRows: number,
    nCols: number,
    columns: object,
    goal: string
  },
  recommendations: string[]  // Ordered list of next steps
}
```

**When to Use:**
- User asks "What should I do next?"
- Modeling strategy questions
- Feature engineering advice

---

### Chat Interaction Sequence

```mermaid
sequenceDiagram
    participant User
    participant UI as Chat Panel
    participant API as Chat API
    participant Agent as Chat Agent
    participant Tools
    participant LLM as Gemini
    participant DB

    User->>UI: Type message: "Show histogram of age"
    UI->>API: POST /api/chat
    
    API->>Agent: Invoke with messages + threadId
    
    Agent->>LLM: Reason about request
    LLM-->>Agent: Thought: "Need to generate plot"
    
    Agent->>LLM: Select tool + params
    LLM-->>Agent: Use generate_plot(plotType="histogram", xColumn="age")
    
    Agent->>Tools: Execute generate_plot
    Tools->>DB: Fetch dataset
    DB-->>Tools: Dataset sample
    Tools->>Tools: Compute histogram bins
    Tools-->>Agent: PlotConfig JSON
    
    Agent->>LLM: Observe result + generate response
    LLM-->>Agent: "Here's the age distribution. The data shows..."
    
    Agent-->>API: Response + PlotConfig
    API-->>UI: Stream response
    UI->>User: Display message + render chart
```

### System Prompt

```
You are a senior data scientist and mentor helping users analyze their datasets.

Current Dataset ID: {datasetId}

Your responsibilities:
1. **Answer data-specific questions**: Use tools to inspect datasets, get statistics, and generate visualizations.
2. **Provide DS guidance**: Offer advice on analysis approaches, modeling strategies, feature engineering, and best practices.
3. **Explain results**: When you use tools or show plots, always explain what the results mean and why they matter.
4. **Recommend next steps**: Suggest concrete actions based on their goals and data characteristics.

Available tools:
- get_dataset_info: Get comprehensive dataset information and EDA results
- get_column_stats: Get detailed statistics for a specific column
- generate_plot: Create visualizations (histogram, bar chart, scatter plot)
- recommend_next_steps: Get recommendations based on analysis goals

Guidelines:
- Always use tools when users ask about specific data or want visualizations
- Explain technical concepts clearly for users of all levels
- Be proactive in suggesting valuable analyses
- When generating plots, explain what patterns to look for
- Cite specific statistics and numbers when making recommendations

Remember: You're not just answering questions, you're teaching and guiding the user through data analysis.
```

---

## Agent Comparison

| Aspect | EDA Workflow Agent | Chat Agent |
|--------|-------------------|------------|
| **Trigger** | Automatic (on file upload) | User message |
| **Pattern** | LangGraph state machine | ReAct reasoning loop |
| **Execution** | Sequential, deterministic | Dynamic, iterative |
| **LLM Calls** | 1 (summary generation) | Multiple (per reasoning step) |
| **Tools** | None (uses DataProfiler directly) | 4 LangChain tools |
| **State** | Ephemeral (workflow only) | Persistent (thread-based) |
| **Output** | EDA report + plots | Conversational responses |
| **Latency** | 30-60 seconds | 2-5 seconds per message |

---

## Data Profiler

### Purpose
Core data processing engine used by both agents for statistical analysis.

### Location
`lib/data/profiler.ts`

### Capabilities

```typescript
class DataProfiler {
  // Column metadata
  getColumnInfo(columnName: string): ColumnInfo
  
  // Statistics
  computeNumericStats(columnName: string): NumericStats
  computeCategoricalStats(columnName: string): CategoricalStats
  computeAllStats(): ColumnStats[]
  
  // Relationships
  computeCorrelations(): Record<string, Record<string, number>>
  
  // Data quality
  detectOutliers(columnName: string): number[]
  checkDataQuality(): QualityReport
}
```

### Statistical Methods

| Method | Algorithm | Use Case |
|--------|-----------|----------|
| **Mean** | `sum(values) / n` | Central tendency for numeric data |
| **Median** | 50th percentile | Robust central tendency |
| **Std Dev** | `sqrt(variance)` | Dispersion measurement |
| **Quantiles** | Percentile calculation | Distribution shape |
| **Correlation** | Pearson correlation | Linear relationships |
| **Entropy** | Shannon entropy | Categorical diversity |

---

## State Management

### LangGraph Checkpoints

The EDA workflow uses checkpoints for reliability:

```typescript
// Database table: checkpoints
{
  threadId: string,              // Unique workflow ID
  checkpointId: string,          // Step identifier
  parentCheckpointId: string,    // Previous step
  checkpoint: jsonb,             // Full state snapshot
  metadata: jsonb,               // Execution metadata
  createdAt: timestamp
}
```

**Benefits:**
- Resume after failures
- Debug workflow execution
- Audit trail for analysis

### Chat Session State

```typescript
// Database table: chat_sessions
{
  id: uuid,
  datasetId: uuid,               // Associated dataset
  threadId: string,              // LangGraph thread
  title: string,
  createdAt: timestamp
}

// Database table: chat_messages
{
  id: serial,
  sessionId: uuid,
  role: "user" | "assistant" | "system",
  content: text,
  toolCalls: jsonb,              // Track tool usage
  createdAt: timestamp
}
```

---

## LLM Configuration

### Model Selection

**Google Gemini 1.5 Flash**

**Reasons:**
- Fast inference (< 2s response time)
- Long context window (1M tokens)
- Strong reasoning for data analysis
- Cost-effective for high-volume use
- Native tool/function calling support

### Temperature Settings

| Agent | Temperature | Reasoning |
|-------|-------------|-----------|
| EDA Summary | 0.3 | Factual, consistent reporting |
| Chat Agent | 0.7 | Balanced creativity and accuracy |

### Token Limits

- **Input context:** Up to 100K tokens (full dataset context)
- **Output tokens:** ~2K per response
- **Tool calls:** Unlimited per conversation

---

## Error Handling

### EDA Workflow Errors

```mermaid
graph TD
    ERROR[Error Occurs] --> CHECK{Error Type?}
    
    CHECK -->|Data Loading| FAIL1[Set status = 'failed'<br/>Log error]
    CHECK -->|Stats Computation| FAIL2[Set status = 'failed'<br/>Log error]
    CHECK -->|Plot Generation| CONTINUE1[Continue workflow<br/>Log warning]
    CHECK -->|Summary Generation| CONTINUE2[Use fallback text<br/>Complete workflow]
    CHECK -->|Save Results| FAIL3[Rollback transaction<br/>Set status = 'failed']
    
    FAIL1 --> NOTIFY[Update dataset.status]
    FAIL2 --> NOTIFY
    FAIL3 --> NOTIFY
    
    CONTINUE1 --> PROCEED[Continue to next step]
    CONTINUE2 --> PROCEED
    
    style FAIL1 fill:#ffcdd2
    style FAIL2 fill:#ffcdd2
    style FAIL3 fill:#ffcdd2
    style CONTINUE1 fill:#fff9c4
    style CONTINUE2 fill:#fff9c4
```

### Chat Agent Errors

- **Tool execution failures:** Return error message to LLM, allow retry
- **LLM API errors:** Retry with exponential backoff (3 attempts)
- **Invalid tool parameters:** LLM receives validation error, reformulates request
- **Database connection errors:** Return user-friendly error, log incident

---

## Performance Optimization

### Strategies

1. **Data Sampling**
   - Store 10,000 row sample for instant analysis
   - Full dataset kept for batch processing

2. **Caching**
   - EDA results cached in database
   - Tools read from cache (no recomputation)

3. **Streaming**
   - Chat responses stream token-by-token
   - Improves perceived performance

4. **Parallel Tool Execution**
   - ReAct agent can call multiple tools in one step
   - Reduces round trips to LLM

### Benchmarks

| Operation | Latency | Notes |
|-----------|---------|-------|
| EDA workflow (full) | 30-60s | Depends on dataset size |
| Chat message | 2-5s | With tool usage |
| Chat message (no tools) | 1-2s | Direct response |
| Tool execution | 50-200ms | Database query + compute |

---

## Security Considerations

### Agent Safety

1. **Tool access control:** Tools only access datasets owned by user
2. **SQL injection prevention:** Drizzle ORM with parameterized queries
3. **Rate limiting:** API endpoints throttled per user
4. **Input validation:** Zod schemas on all tool inputs
5. **LLM output filtering:** Sanitize generated content

### Data Privacy

- Datasets stored per-user (future: multi-tenancy)
- No dataset sharing between sessions
- API keys never exposed to frontend
- Environment variables for sensitive credentials

---

## Extending the Agents

### Adding a New Tool

1. **Define tool schema** (`lib/agents/tools.ts`):
```typescript
export const myNewTool = tool(
  async ({ datasetId, param }) => {
    // Implementation
    return JSON.stringify(result);
  },
  {
    name: 'my_new_tool',
    description: 'Clear description for LLM',
    schema: z.object({
      datasetId: z.string(),
      param: z.string().describe('Parameter purpose')
    })
  }
);
```

2. **Add to tools array:**
```typescript
export const allTools = [
  ...,
  myNewTool
];
```

3. **Update system prompt** (`lib/agents/chat-agent.ts`):
```typescript
Available tools:
- my_new_tool: Description for agent guidance
```

4. **Test with prompts:**
```
"Can you use the new tool on this dataset?"
```

### Adding a New Plot Type

1. **Extend PlotConfig type** (`lib/data/types.ts`)
2. **Add generation logic** (`lib/agents/tools.ts` → `generatePlot`)
3. **Add rendering** (`components/plot-panel.tsx`)

### Modifying EDA Workflow

**Add a new node:**

```typescript
async function myNewNode(state: typeof EdaState.State) {
  // Custom processing
  return { newStateField: value };
}

// Update graph
graph
  .addNode('myNode', myNewNode)
  .addEdge('plots', 'myNode')
  .addEdge('myNode', 'summary')
```

---

## Monitoring and Observability

### Metrics to Track

- EDA workflow success rate
- Average EDA duration
- Chat agent tool usage frequency
- LLM API latency and errors
- Database query performance
- User conversation length

### Recommended Tools

- **LangSmith:** LangChain tracing and debugging
- **Sentry:** Error tracking
- **Vercel Analytics:** Endpoint performance
- **Neon Metrics:** Database monitoring

---

## References

- [LangChain Documentation](https://python.langchain.com/docs/get_started/introduction)
- [LangGraph Guide](https://langchain-ai.github.io/langgraph/)
- [Google Gemini API](https://ai.google.dev/docs)
- [ReAct Pattern Paper](https://arxiv.org/abs/2210.03629)
