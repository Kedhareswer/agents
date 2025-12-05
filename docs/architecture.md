# System Architecture

This document provides a comprehensive overview of the Data Scientist Copilot architecture, including system design, data flow, component interactions, and technical decisions.

---

## Table of Contents

1. [High-Level Architecture](#high-level-architecture)
2. [Component Breakdown](#component-breakdown)
3. [Data Flow](#data-flow)
4. [Database Schema](#database-schema)
5. [Agent System](#agent-system)
6. [API Design](#api-design)
7. [Frontend Architecture](#frontend-architecture)
8. [Security Architecture](#security-architecture)
9. [Performance Considerations](#performance-considerations)
10. [Scalability](#scalability)

---

## High-Level Architecture

### System Overview

```mermaid
graph TB
    subgraph "Client Layer"
        BROWSER[Web Browser]
        UI[Next.js React App]
    end
    
    subgraph "Application Layer"
        subgraph "Next.js Server"
            PAGES[App Router Pages]
            API[API Routes]
        end
        
        subgraph "Agent System"
            EDA[EDA Workflow<br/>LangGraph]
            CHAT[Chat Agent<br/>ReAct]
            TOOLS[LangChain Tools]
        end
        
        subgraph "Business Logic"
            PROFILER[Data Profiler]
            VALIDATOR[Input Validator]
            FORMATTER[Response Formatter]
        end
    end
    
    subgraph "External Services"
        GEMINI[Google Gemini API<br/>LLM]
        DB[(Neon Postgres<br/>Database)]
    end
    
    BROWSER <--> UI
    UI <--> PAGES
    PAGES <--> API
    
    API --> EDA
    API --> CHAT
    API --> DB
    
    EDA --> PROFILER
    EDA --> GEMINI
    EDA --> DB
    
    CHAT --> TOOLS
    CHAT --> GEMINI
    TOOLS --> DB
    TOOLS --> PROFILER
    
    style UI fill:#e3f2fd
    style EDA fill:#fff3e0
    style CHAT fill:#e8f5e9
    style GEMINI fill:#fce4ec
    style DB fill:#f3e5f5
```

### Technology Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | Next.js 14, React 19, TypeScript, Tailwind CSS 4, Recharts |
| **Backend** | Next.js API Routes, Node.js 20+ |
| **AI/ML** | LangChain, LangGraph, Google Gemini 1.5 Flash |
| **Database** | Neon Postgres, Drizzle ORM |
| **Data Processing** | PapaParse, simple-statistics |
| **Deployment** | Vercel (Frontend + API), Neon (Database) |

---

## Component Breakdown

### 1. Frontend Components

```mermaid
graph TD
    subgraph "Page Components"
        HOME[Home Page<br/>app/page.tsx]
        DATASET[Dataset Page<br/>app/datasets/[id]/page.tsx]
    end
    
    subgraph "Feature Components"
        UPLOAD[UploadPanel<br/>File Upload UI]
        EDA_DISPLAY[EdaSummary<br/>Analysis Display]
        CHAT_UI[ChatPanel<br/>Chat Interface]
        PLOT[PlotPanel<br/>Chart Renderer]
    end
    
    subgraph "Shared Components"
        LAYOUT[Layout<br/>App Shell]
        LOADING[Loading States]
        ERROR[Error Boundaries]
    end
    
    HOME --> UPLOAD
    DATASET --> EDA_DISPLAY
    DATASET --> CHAT_UI
    DATASET --> PLOT
    
    EDA_DISPLAY --> PLOT
    CHAT_UI --> PLOT
    
    style HOME fill:#e3f2fd
    style DATASET fill:#e3f2fd
```

#### Component Responsibilities

| Component | File | Purpose |
|-----------|------|---------|
| **UploadPanel** | `components/upload-panel.tsx` | CSV file upload with drag-and-drop |
| **EdaSummary** | `components/eda-summary.tsx` | Display EDA results, stats, correlations |
| **ChatPanel** | `components/chat-panel.tsx` | Chat interface with message history |
| **PlotPanel** | `components/plot-panel.tsx` | Render visualizations (histogram, bar, scatter) |

---

### 2. API Layer

```mermaid
graph LR
    subgraph "API Routes"
        UPLOAD_API[POST /api/upload<br/>File Upload]
        DATASET_API[GET /api/datasets/[id]<br/>Fetch Dataset]
        CHAT_API[POST /api/chat<br/>Chat Message]
    end
    
    subgraph "Request Flow"
        PARSE[Parse Request]
        VALIDATE[Validate Input]
        PROCESS[Process Logic]
        RESPOND[Send Response]
    end
    
    UPLOAD_API --> PARSE
    DATASET_API --> PARSE
    CHAT_API --> PARSE
    
    PARSE --> VALIDATE
    VALIDATE --> PROCESS
    PROCESS --> RESPOND
    
    style UPLOAD_API fill:#fff3e0
    style DATASET_API fill:#e8f5e9
    style CHAT_API fill:#f3e5f5
```

#### API Endpoints

| Endpoint | Method | Purpose | Response |
|----------|--------|---------|----------|
| `/api/upload` | POST | Upload CSV file | `{ datasetId, status }` |
| `/api/datasets/[id]` | GET | Get dataset + EDA results | `{ dataset, eda }` |
| `/api/chat` | POST | Send chat message | Streaming text response |

See [API Reference](./api-reference.md) for detailed documentation.

---

### 3. Agent System Architecture

```mermaid
graph TB
    subgraph "EDA Workflow Agent"
        START_EDA([File Uploaded])
        LOAD[Load Dataset<br/>from Database]
        STATS[Compute Stats<br/>DataProfiler]
        PLOTS[Generate Plots<br/>Histograms, Bar, Scatter]
        SUMMARY[Generate Summary<br/>Gemini LLM]
        SAVE[Save Results<br/>to Database]
        END_EDA([Workflow Complete])
        
        START_EDA --> LOAD
        LOAD --> STATS
        STATS --> PLOTS
        PLOTS --> SUMMARY
        SUMMARY --> SAVE
        SAVE --> END_EDA
    end
    
    subgraph "Chat Agent"
        START_CHAT([User Message])
        REASON[Reason<br/>What does user want?]
        DECIDE{Need Tool?}
        SELECT[Select Tool<br/>& Parameters]
        EXECUTE[Execute Tool]
        OBSERVE[Observe Result]
        RESPOND[Generate Response]
        END_CHAT([Stream to User])
        
        START_CHAT --> REASON
        REASON --> DECIDE
        DECIDE -->|Yes| SELECT
        DECIDE -->|No| RESPOND
        SELECT --> EXECUTE
        EXECUTE --> OBSERVE
        OBSERVE --> REASON
        RESPOND --> END_CHAT
    end
    
    style START_EDA fill:#c8e6c9
    style START_CHAT fill:#c8e6c9
    style END_EDA fill:#ffccbc
    style END_CHAT fill:#ffccbc
    style SUMMARY fill:#fce4ec
    style REASON fill:#fce4ec
```

**Key Differences:**

| Aspect | EDA Workflow | Chat Agent |
|--------|-------------|------------|
| Pattern | State machine (sequential) | ReAct loop (iterative) |
| Trigger | Automatic on upload | User message |
| LLM Calls | 1 (summary generation) | Multiple (reasoning steps) |
| Tools | None (direct profiler) | 4 LangChain tools |
| State | Ephemeral | Persistent (thread-based) |

See [AGENTS.md](../AGENTS.md) for complete agent documentation.

---

## Data Flow

### Upload to EDA Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as Frontend
    participant API as Upload API
    participant DB as Database
    participant EDA as EDA Agent
    participant LLM as Gemini
    
    User->>UI: Drop CSV file
    UI->>API: POST /api/upload (FormData)
    
    API->>API: Parse CSV (PapaParse)
    API->>API: Validate data
    API->>DB: INSERT dataset record
    API->>DB: Store sample (10K rows)
    
    DB-->>API: Return datasetId
    API-->>UI: 202 Accepted {datasetId}
    
    API->>EDA: Trigger runEda(datasetId)
    Note over API,EDA: Async execution
    
    UI->>UI: Start polling
    loop Every 2 seconds
        UI->>API: GET /api/datasets/{id}
        API->>DB: Query dataset
        DB-->>API: {status: "pending"}
        API-->>UI: {status: "pending"}
    end
    
    Note over EDA: Workflow executing...
    EDA->>DB: Load dataset
    EDA->>EDA: Compute statistics
    EDA->>EDA: Generate plots
    EDA->>LLM: Generate text summary
    LLM-->>EDA: AI-generated narrative
    EDA->>DB: Save EDA results
    EDA->>DB: UPDATE status = "completed"
    
    UI->>API: GET /api/datasets/{id}
    API->>DB: Query dataset + EDA
    DB-->>API: {status: "completed", eda: {...}}
    API-->>UI: Complete dataset with EDA
    UI->>UI: Display results
```

### Chat Interaction Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as Chat UI
    participant API as Chat API
    participant Agent as Chat Agent
    participant Tools
    participant LLM as Gemini
    participant DB
    
    User->>UI: Type: "Show histogram of age"
    UI->>API: POST /api/chat
    Note over UI,API: {datasetId, messages, threadId}
    
    API->>Agent: Invoke agent
    Agent->>LLM: Reason about request
    LLM-->>Agent: "User wants visualization"
    
    Agent->>LLM: Select tool & parameters
    LLM-->>Agent: generate_plot(type="histogram", xColumn="age")
    
    Agent->>Tools: Execute generate_plot
    Tools->>DB: Fetch dataset sample
    DB-->>Tools: Dataset rows
    Tools->>Tools: Compute histogram bins
    Tools-->>Agent: PlotConfig JSON
    
    Agent->>LLM: Formulate response
    Note over Agent,LLM: Context: tool result + user question
    LLM-->>Agent: "Here's the age distribution..."
    
    Agent-->>API: Response + PlotConfig
    API-->>UI: Stream response (chunks)
    UI->>UI: Display message + render chart
```

---

## Database Schema

### Entity-Relationship Diagram

```mermaid
erDiagram
    DATASETS ||--o{ EDA_RUNS : has
    DATASETS ||--o{ CHAT_SESSIONS : has
    CHAT_SESSIONS ||--o{ CHAT_MESSAGES : contains
    
    DATASETS {
        uuid id PK
        text name
        timestamp created_at
        integer n_rows
        integer n_cols
        text status
        jsonb sample_json
        jsonb metadata_json
        jsonb column_types
    }
    
    EDA_RUNS {
        uuid id PK
        uuid dataset_id FK
        timestamp created_at
        jsonb summary_json
        jsonb correlation_json
        jsonb plots_json
        text text_summary
    }
    
    CHAT_SESSIONS {
        uuid id PK
        uuid dataset_id FK
        timestamp created_at
        text title
        text thread_id UK
    }
    
    CHAT_MESSAGES {
        serial id PK
        uuid session_id FK
        text role
        text content
        jsonb tool_calls
        timestamp created_at
    }
    
    CHECKPOINTS {
        text thread_id PK
        text checkpoint_id
        text parent_checkpoint_id
        jsonb checkpoint
        jsonb metadata
        timestamp created_at
    }
```

### Schema Details

#### `datasets` Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `name` | TEXT | Original filename |
| `created_at` | TIMESTAMP | Upload timestamp |
| `n_rows` | INTEGER | Total row count |
| `n_cols` | INTEGER | Column count |
| `status` | TEXT | `pending`, `processing`, `completed`, `failed` |
| `sample_json` | JSONB | First 10,000 rows |
| `metadata_json` | JSONB | File metadata |
| `column_types` | JSONB | Inferred column types |

#### `eda_runs` Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `dataset_id` | UUID | Foreign key to datasets |
| `created_at` | TIMESTAMP | EDA execution time |
| `summary_json` | JSONB | Column stats, distributions |
| `correlation_json` | JSONB | Correlation matrix |
| `plots_json` | JSONB | Default plot configurations |
| `text_summary` | TEXT | AI-generated narrative |

#### `chat_sessions` Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `dataset_id` | UUID | Foreign key to datasets |
| `created_at` | TIMESTAMP | Session start time |
| `title` | TEXT | Session title (optional) |
| `thread_id` | TEXT | LangGraph thread identifier (unique) |

#### `chat_messages` Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | SERIAL | Primary key |
| `session_id` | UUID | Foreign key to chat_sessions |
| `role` | TEXT | `user`, `assistant`, `system` |
| `content` | TEXT | Message text |
| `tool_calls` | JSONB | Tools used in this message |
| `created_at` | TIMESTAMP | Message timestamp |

#### `checkpoints` Table (LangGraph)

| Column | Type | Description |
|--------|------|-------------|
| `thread_id` | TEXT | Primary key, LangGraph thread |
| `checkpoint_id` | TEXT | Checkpoint identifier |
| `parent_checkpoint_id` | TEXT | Previous checkpoint |
| `checkpoint` | JSONB | Full state snapshot |
| `metadata` | JSONB | Execution metadata |
| `created_at` | TIMESTAMP | Checkpoint time |

---

## Agent System

### EDA Workflow State Machine

```mermaid
stateDiagram-v2
    [*] --> LoadDataset
    
    LoadDataset --> ComputeStats: Success
    LoadDataset --> [*]: Error
    
    ComputeStats --> GeneratePlots: Success
    ComputeStats --> [*]: Error
    
    GeneratePlots --> GenerateSummary: Success
    GeneratePlots --> [*]: Error
    
    GenerateSummary --> SaveResults: Success
    GenerateSummary --> SaveResults: LLM Error (continue)
    
    SaveResults --> [*]: Success
    SaveResults --> [*]: Error
    
    note right of LoadDataset
        Fetch from DB
        Initialize DataProfiler
    end note
    
    note right of ComputeStats
        Column types
        Statistics
        Correlations
    end note
    
    note right of GeneratePlots
        Histogram (first numeric)
        Bar chart (first categorical)
        Scatter (two numeric cols)
    end note
    
    note right of GenerateSummary
        Gemini LLM call
        Fallback on error
    end note
```

### Chat Agent ReAct Loop

```mermaid
flowchart TD
    START([User Message]) --> REASON[Reasoning Step<br/>Analyze user intent]
    
    REASON --> DECIDE{Tool Needed?}
    
    DECIDE -->|Yes| TOOL_SELECT[Tool Selection<br/>Pick tool & params]
    DECIDE -->|No| DIRECT[Direct Response<br/>Answer without tools]
    
    TOOL_SELECT --> TOOL_EXEC[Tool Execution<br/>Call LangChain tool]
    TOOL_EXEC --> OBSERVE[Observation<br/>Process tool result]
    
    OBSERVE --> LOOP{More Tools?}
    LOOP -->|Yes| TOOL_SELECT
    LOOP -->|No| FORMULATE
    
    FORMULATE[Formulate Response<br/>Synthesize answer]
    DIRECT --> FORMULATE
    
    FORMULATE --> END([Stream to User])
    
    style REASON fill:#bbdefb
    style TOOL_EXEC fill:#fff9c4
    style FORMULATE fill:#c8e6c9
```

**Tool Execution Detail:**

```typescript
// Tool: generate_plot
Input: { datasetId, plotType, xColumn, yColumn?, title? }

Steps:
1. Validate parameters (Zod schema)
2. Fetch dataset sample from DB
3. Initialize DataProfiler
4. Compute plot data (bins, aggregations)
5. Format as PlotConfig JSON
6. Return to agent

Output: PlotConfig { id, type, title, xColumn, yColumn, data }
```

See [AGENTS.md](../AGENTS.md) for complete details.

---

## API Design

### Request/Response Patterns

#### 1. Upload CSV

```http
POST /api/upload
Content-Type: multipart/form-data

Body: FormData { file: File }
```

**Response:**
```json
{
  "datasetId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "pending",
  "name": "customers.csv",
  "nRows": 5000,
  "nCols": 12
}
```

#### 2. Get Dataset + EDA

```http
GET /api/datasets/550e8400-e29b-41d4-a716-446655440000
```

**Response:**
```json
{
  "dataset": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "customers.csv",
    "status": "completed",
    "nRows": 5000,
    "nCols": 12,
    "createdAt": "2024-12-05T14:30:00Z"
  },
  "eda": {
    "summary": {
      "nRows": 5000,
      "nCols": 12,
      "columns": [...],
      "stats": [...],
      "correlations": {...},
      "plots": [...]
    },
    "textSummary": "This dataset contains..."
  }
}
```

#### 3. Chat Message

```http
POST /api/chat
Content-Type: application/json

{
  "datasetId": "550e8400-e29b-41d4-a716-446655440000",
  "threadId": "thread_abc123",
  "messages": [
    { "role": "user", "content": "Show histogram of age" }
  ]
}
```

**Response:** Server-Sent Events (SSE) stream
```
data: {"type":"token","content":"Here's"}
data: {"type":"token","content":" the"}
data: {"type":"token","content":" age"}
data: {"type":"token","content":" distribution"}
data: {"type":"plot","config":{...}}
data: {"type":"done"}
```

---

## Frontend Architecture

### Component Hierarchy

```mermaid
graph TD
    ROOT[app/layout.tsx<br/>Root Layout]
    
    HOME[app/page.tsx<br/>Home Page]
    DATASET[app/datasets/[id]/page.tsx<br/>Dataset Page]
    
    UPLOAD[UploadPanel]
    EDA[EdaSummary]
    CHAT[ChatPanel]
    PLOT[PlotPanel]
    
    ROOT --> HOME
    ROOT --> DATASET
    
    HOME --> UPLOAD
    DATASET --> EDA
    DATASET --> CHAT
    
    EDA --> PLOT
    CHAT --> PLOT
    
    style ROOT fill:#e1f5fe
    style HOME fill:#f3e5f5
    style DATASET fill:#f3e5f5
```

### State Management

**Client-side state:**
- React `useState` for local UI state
- No global state library (Redux/Zustand)
- Server state cached by Next.js

**Polling pattern for EDA:**
```typescript
useEffect(() => {
  if (dataset?.status === 'pending') {
    const interval = setInterval(async () => {
      const updated = await fetch(`/api/datasets/${id}`);
      setDataset(updated);
      if (updated.status === 'completed') {
        clearInterval(interval);
      }
    }, 2000);
    return () => clearInterval(interval);
  }
}, [dataset?.status]);
```

### Rendering Strategy

| Route | Rendering | Reason |
|-------|-----------|--------|
| `/` | Server Component | Static upload page |
| `/datasets/[id]` | Server Component (initial) + Client polling | SEO + dynamic updates |
| Components | Client Components | Interactivity required |

---

## Security Architecture

### Authentication & Authorization

**Current:** No authentication (single-user demo)

**Future:** Add Next-Auth with:
- User sessions
- Dataset ownership
- API route protection

### Data Security

```mermaid
flowchart LR
    INPUT[User Input] --> VALIDATE[Zod Validation]
    VALIDATE --> SANITIZE[SQL Injection Prevention<br/>Drizzle ORM]
    SANITIZE --> PROCESS[Business Logic]
    PROCESS --> ENCRYPT[Postgres SSL<br/>Neon]
    ENCRYPT --> DB[(Database)]
    
    style VALIDATE fill:#fff3e0
    style ENCRYPT fill:#e8f5e9
```

**Protections:**
1. **Input validation:** Zod schemas on all API inputs
2. **SQL injection:** Drizzle ORM with parameterized queries
3. **File upload limits:** 50MB max, CSV only
4. **Rate limiting:** API route throttling (future)
5. **Environment variables:** Secrets in `.env.local`, never committed
6. **HTTPS:** Enforced in production (Vercel + Neon)

---

## Performance Considerations

### Optimization Strategies

#### 1. Data Sampling

```mermaid
graph LR
    UPLOAD[CSV Upload<br/>1M rows] --> SAMPLE[Sample 10K rows]
    SAMPLE --> STORE[Store in DB]
    STORE --> ANALYZE[Quick Analysis]
    
    UPLOAD --> ARCHIVE[Full dataset]
    ARCHIVE --> BATCH[Batch Processing<br/>Future]
    
    style SAMPLE fill:#c8e6c9
    style ANALYZE fill:#c8e6c9
```

**Rationale:** Instant analysis on subset, full processing async

#### 2. Caching Strategy

| Item | Cache Location | TTL | Invalidation |
|------|---------------|-----|--------------|
| EDA results | Postgres | Permanent | On re-upload |
| Dataset metadata | Postgres | Permanent | On update |
| Chat messages | Postgres | Permanent | Never |
| LLM responses | None | - | Real-time |

#### 3. Streaming Responses

- **Chat:** Token-by-token streaming via SSE
- **EDA:** Polling (consider WebSockets for real-time)

#### 4. Database Indexing

```sql
-- Key indexes for performance
CREATE INDEX idx_datasets_status ON datasets(status);
CREATE INDEX idx_eda_runs_dataset_id ON eda_runs(dataset_id);
CREATE INDEX idx_chat_sessions_dataset_id ON chat_sessions(dataset_id);
CREATE INDEX idx_chat_messages_session_id ON chat_messages(session_id);
```

---

## Scalability

### Current Limitations

| Resource | Limit | Bottleneck |
|----------|-------|------------|
| File upload | 50MB | API route body parser |
| Rows analyzed | 10,000 | Memory constraints |
| Concurrent EDA | ~10 | Server CPU |
| Concurrent chats | ~100 | Gemini API rate limits |

### Scale-Up Strategies

```mermaid
graph TB
    subgraph "Current Architecture"
        VERCEL[Vercel Serverless]
        NEON[Neon Postgres]
        GEMINI[Gemini API]
    end
    
    subgraph "Scale-Up Options"
        QUEUE[Task Queue<br/>BullMQ + Redis]
        WORKERS[Background Workers<br/>Separate processes]
        CACHE[Redis Cache<br/>LLM responses]
        CDN[CDN<br/>Static assets]
    end
    
    VERCEL -.->|Add| QUEUE
    VERCEL -.->|Add| WORKERS
    VERCEL -.->|Add| CACHE
    VERCEL -.->|Add| CDN
    
    QUEUE --> WORKERS
    WORKERS --> NEON
    WORKERS --> GEMINI
    
    style QUEUE fill:#fff3e0
    style WORKERS fill:#fff3e0
```

### Recommended Improvements

1. **Task Queue:** BullMQ for EDA workflows
2. **Worker Processes:** Separate EDA execution from API
3. **Redis Cache:** Cache frequent LLM queries
4. **Connection Pooling:** PgBouncer for Postgres
5. **Horizontal Scaling:** Multiple Vercel instances
6. **Rate Limiting:** Per-user quotas

---

## Monitoring & Observability

### Metrics to Track

```mermaid
graph LR
    subgraph "Application Metrics"
        API_LATENCY[API Latency]
        ERROR_RATE[Error Rate]
        THROUGHPUT[Request Throughput]
    end
    
    subgraph "Agent Metrics"
        EDA_DURATION[EDA Duration]
        TOOL_USAGE[Tool Call Frequency]
        LLM_TOKENS[LLM Token Usage]
    end
    
    subgraph "Database Metrics"
        QUERY_TIME[Query Duration]
        CONN_POOL[Connection Pool]
        DB_SIZE[Database Size]
    end
    
    API_LATENCY --> DASHBOARD[Monitoring Dashboard]
    ERROR_RATE --> DASHBOARD
    THROUGHPUT --> DASHBOARD
    EDA_DURATION --> DASHBOARD
    TOOL_USAGE --> DASHBOARD
    LLM_TOKENS --> DASHBOARD
    QUERY_TIME --> DASHBOARD
    CONN_POOL --> DASHBOARD
    DB_SIZE --> DASHBOARD
    
    style DASHBOARD fill:#e1f5fe
```

### Recommended Tools

- **LangSmith:** LangChain tracing and debugging
- **Vercel Analytics:** Endpoint performance
- **Neon Metrics:** Database monitoring
- **Sentry:** Error tracking
- **Google AI Studio:** API usage and quotas

---

## Design Decisions

### Key Architectural Choices

| Decision | Rationale | Trade-offs |
|----------|-----------|------------|
| **LangGraph for EDA** | Deterministic workflows, state management | Less flexible than pure code |
| **ReAct for Chat** | Dynamic tool selection, iterative reasoning | Higher latency than direct prompts |
| **Neon Postgres** | Serverless, auto-scaling, PostgreSQL compatibility | Cost scales with usage |
| **Gemini 1.5 Flash** | Fast, affordable, strong reasoning | Less powerful than GPT-4 |
| **Next.js App Router** | Modern, server components, API routes | Learning curve |
| **Drizzle ORM** | Type-safe, lightweight, edge-compatible | Smaller community vs. Prisma |
| **10K row sampling** | Instant analysis | May miss patterns in full dataset |
| **No authentication** | Faster MVP development | Not production-ready for multi-user |

---

## Future Enhancements

### Roadmap

1. **Authentication:** Multi-user with Next-Auth
2. **Real-time Updates:** WebSockets for EDA progress
3. **Advanced Plots:** Box plots, heatmaps, pair plots
4. **Data Cleaning Tools:** Handle missing values, outliers
5. **Model Training:** AutoML workflows via LangGraph
6. **Collaboration:** Share datasets and analyses
7. **Export:** Download reports as PDF/HTML

---

## References

- [Next.js Architecture](https://nextjs.org/docs/app/building-your-application)
- [LangGraph Concepts](https://langchain-ai.github.io/langgraph/)
- [Agent Architecture Patterns](https://python.langchain.com/docs/modules/agents/)
- [Neon Architecture](https://neon.tech/docs/introduction)

---

**Last Updated:** December 2024
