# API Reference

Complete reference documentation for all API endpoints in the Data Scientist Copilot platform.

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Endpoints](#endpoints)
   - [POST /api/upload](#post-apiupload)
   - [GET /api/datasets/:id](#get-apidatasetsid)
   - [POST /api/chat](#post-apichat)
4. [Data Models](#data-models)
5. [Error Handling](#error-handling)
6. [Rate Limits](#rate-limits)
7. [Examples](#examples)

---

## Overview

### Base URL

```
Development:  http://localhost:3000
Production:   https://your-app.vercel.app
```

### Request/Response Format

- **Content-Type:** `application/json` (except `/api/upload` which uses `multipart/form-data`)
- **Response Format:** JSON
- **Character Encoding:** UTF-8

### HTTP Methods

| Method | Usage |
|--------|-------|
| `GET` | Retrieve resources |
| `POST` | Create resources or trigger actions |
| `PUT` | Update resources (future) |
| `DELETE` | Delete resources (future) |

---

## Authentication

**Current:** No authentication required (single-user demo)

**Future:** Bearer token authentication

```http
Authorization: Bearer <token>
```

---

## Endpoints

### POST /api/upload

Upload a CSV file and trigger automatic EDA workflow.

#### Request

```http
POST /api/upload HTTP/1.1
Host: localhost:3000
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary
```

**Body (FormData):**

```
------WebKitFormBoundary
Content-Disposition: form-data; name="file"; filename="customers.csv"
Content-Type: text/csv

customer_id,age,income,region
1,28,65000,Northeast
...
------WebKitFormBoundary--
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `file` | File | Yes | CSV file (max 50MB) |

#### Response

**Success (202 Accepted):**

```json
{
  "datasetId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "pending",
  "name": "customers.csv",
  "nRows": 5000,
  "nCols": 6,
  "createdAt": "2024-12-05T14:30:00.000Z"
}
```

**Error (400 Bad Request):**

```json
{
  "error": "No file uploaded"
}
```

**Error (413 Payload Too Large):**

```json
{
  "error": "File size exceeds 50MB limit"
}
```

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant Client
    participant API as /api/upload
    participant DB as Database
    participant EDA as EDA Agent
    
    Client->>API: POST multipart/form-data
    API->>API: Parse CSV (PapaParse)
    API->>API: Validate format
    API->>DB: INSERT dataset
    API->>DB: Store sample (10K rows)
    DB-->>API: Return datasetId
    API-->>Client: 202 Accepted {datasetId, status: "pending"}
    
    API->>EDA: Trigger runEda(datasetId)
    Note over EDA: Async execution (30-60s)
```

#### cURL Example

```bash
curl -X POST http://localhost:3000/api/upload \
  -F "file=@customers.csv"
```

#### JavaScript Example

```javascript
const formData = new FormData();
formData.append('file', file);

const response = await fetch('/api/upload', {
  method: 'POST',
  body: formData
});

const result = await response.json();
console.log('Dataset ID:', result.datasetId);
```

---

### GET /api/datasets/:id

Retrieve dataset metadata and EDA results.

#### Request

```http
GET /api/datasets/550e8400-e29b-41d4-a716-446655440000 HTTP/1.1
Host: localhost:3000
```

**Parameters:**

| Parameter | Type | Location | Required | Description |
|-----------|------|----------|----------|-------------|
| `id` | UUID | Path | Yes | Dataset identifier |

#### Response

**Success (200 OK) - Pending:**

```json
{
  "dataset": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "customers.csv",
    "status": "pending",
    "nRows": 5000,
    "nCols": 6,
    "createdAt": "2024-12-05T14:30:00.000Z"
  },
  "eda": null
}
```

**Success (200 OK) - Completed:**

```json
{
  "dataset": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "customers.csv",
    "status": "completed",
    "nRows": 5000,
    "nCols": 6,
    "createdAt": "2024-12-05T14:30:00.000Z"
  },
  "eda": {
    "summary": {
      "nRows": 5000,
      "nCols": 6,
      "columns": [
        {
          "name": "customer_id",
          "type": "numeric",
          "missing": 0,
          "missingPercent": 0,
          "unique": 5000
        },
        {
          "name": "age",
          "type": "numeric",
          "missing": 100,
          "missingPercent": 2,
          "unique": 45
        },
        {
          "name": "region",
          "type": "categorical",
          "missing": 0,
          "missingPercent": 0,
          "unique": 4
        }
      ],
      "stats": [
        {
          "column": "age",
          "mean": 34.5,
          "median": 33,
          "std": 8.2,
          "min": 18,
          "max": 65,
          "q25": 28,
          "q75": 42
        }
      ],
      "correlations": {
        "age": {
          "age": 1.0,
          "income": 0.82,
          "purchases": 0.65
        },
        "income": {
          "age": 0.82,
          "income": 1.0,
          "purchases": 0.78
        }
      },
      "plots": [
        {
          "id": "hist-age",
          "type": "histogram",
          "title": "Distribution of age",
          "xColumn": "age",
          "data": [
            {"bin": "18-22", "count": 250},
            {"bin": "23-27", "count": 450},
            {"bin": "28-32", "count": 800}
          ]
        }
      ]
    },
    "textSummary": "This dataset contains 5000 customer records..."
  }
}
```

**Error (404 Not Found):**

```json
{
  "error": "Dataset not found"
}
```

#### Status Values

| Status | Description | Next Action |
|--------|-------------|-------------|
| `pending` | EDA not started | Poll again |
| `processing` | EDA in progress | Poll again |
| `completed` | EDA finished | Display results |
| `failed` | EDA error | Show error message |

#### Polling Pattern

```javascript
async function waitForEDA(datasetId) {
  const maxAttempts = 60; // 2 minutes
  const interval = 2000; // 2 seconds
  
  for (let i = 0; i < maxAttempts; i++) {
    const response = await fetch(`/api/datasets/${datasetId}`);
    const data = await response.json();
    
    if (data.dataset.status === 'completed') {
      return data;
    } else if (data.dataset.status === 'failed') {
      throw new Error('EDA failed');
    }
    
    await new Promise(resolve => setTimeout(resolve, interval));
  }
  
  throw new Error('EDA timeout');
}
```

#### cURL Example

```bash
curl http://localhost:3000/api/datasets/550e8400-e29b-41d4-a716-446655440000
```

---

### POST /api/chat

Send a message to the chat agent and receive streaming response.

#### Request

```http
POST /api/chat HTTP/1.1
Host: localhost:3000
Content-Type: application/json
```

**Body:**

```json
{
  "datasetId": "550e8400-e29b-41d4-a716-446655440000",
  "threadId": "thread_abc123",
  "messages": [
    {
      "role": "user",
      "content": "Show me a histogram of the age column"
    }
  ]
}
```

**Parameters:**

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `datasetId` | UUID | Yes | Dataset identifier |
| `threadId` | String | Yes | Conversation thread ID |
| `messages` | Array | Yes | Conversation history |
| `messages[].role` | String | Yes | `"user"` or `"assistant"` |
| `messages[].content` | String | Yes | Message text |

#### Response

**Success (200 OK) - Server-Sent Events:**

```
Content-Type: text/event-stream
Cache-Control: no-cache
Connection: keep-alive

data: {"type":"token","content":"Here's"}

data: {"type":"token","content":" the"}

data: {"type":"token","content":" age"}

data: {"type":"token","content":" distribution"}

data: {"type":"plot","config":{"id":"plot-1234","type":"histogram","title":"Distribution of age","xColumn":"age","data":[...]}}

data: {"type":"token","content":"."}

data: {"type":"token","content":" The"}

data: {"type":"token","content":" data"}

data: {"type":"done"}
```

**Event Types:**

| Type | Description | Data |
|------|-------------|------|
| `token` | Single word/token from LLM | `{type, content}` |
| `plot` | Visualization configuration | `{type, config}` |
| `tool_call` | Tool execution started | `{type, tool, params}` |
| `tool_result` | Tool execution result | `{type, result}` |
| `done` | Stream complete | `{type}` |

**Error (400 Bad Request):**

```json
{
  "error": "Missing required field: datasetId"
}
```

**Error (404 Not Found):**

```json
{
  "error": "Dataset not found"
}
```

#### Sequence Diagram

```mermaid
sequenceDiagram
    participant Client
    participant API as /api/chat
    participant Agent as Chat Agent
    participant Tools
    participant LLM as Gemini
    
    Client->>API: POST {datasetId, threadId, messages}
    API->>Agent: Invoke agent
    
    loop ReAct Loop
        Agent->>LLM: Reason about request
        LLM-->>Agent: Thought + Action
        
        alt Tool needed
            Agent->>Tools: Execute tool
            Tools-->>Agent: Result
            API-->>Client: data: {"type":"tool_call"}
            API-->>Client: data: {"type":"tool_result"}
        end
        
        Agent->>LLM: Generate response
        LLM-->>Agent: Token stream
        
        loop For each token
            Agent-->>API: Token
            API-->>Client: data: {"type":"token"}
        end
    end
    
    API-->>Client: data: {"type":"done"}
```

#### JavaScript Example (Fetch API)

```javascript
async function sendChatMessage(datasetId, threadId, messages) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      datasetId,
      threadId,
      messages
    })
  });
  
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    const chunk = decoder.decode(value);
    const lines = chunk.split('\n');
    
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = JSON.parse(line.slice(6));
        
        if (data.type === 'token') {
          console.log(data.content);
        } else if (data.type === 'plot') {
          console.log('Plot:', data.config);
        } else if (data.type === 'done') {
          console.log('Stream complete');
        }
      }
    }
  }
}
```

#### cURL Example

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "datasetId": "550e8400-e29b-41d4-a716-446655440000",
    "threadId": "thread_abc123",
    "messages": [
      {
        "role": "user",
        "content": "Show me a histogram of age"
      }
    ]
  }'
```

---

## Data Models

### Dataset

```typescript
{
  id: string;              // UUID
  name: string;            // Original filename
  status: string;          // "pending" | "processing" | "completed" | "failed"
  nRows: number;           // Total row count
  nCols: number;           // Column count
  createdAt: string;       // ISO 8601 timestamp
  sampleJson?: any[];      // First 10K rows (not in API response)
  metadataJson?: object;   // File metadata
  columnTypes?: object;    // Inferred types
}
```

### EdaSummary

```typescript
{
  nRows: number;
  nCols: number;
  columns: ColumnInfo[];
  stats: ColumnStats[];
  correlations?: Record<string, Record<string, number>>;
  plots: PlotConfig[];
  textSummary: string;
}
```

### ColumnInfo

```typescript
{
  name: string;
  type: "numeric" | "categorical" | "datetime" | "text";
  missing: number;
  missingPercent: number;
  unique: number;
}
```

### ColumnStats

```typescript
// For numeric columns
{
  column: string;
  mean: number;
  median: number;
  std: number;
  min: number;
  max: number;
  q25: number;
  q75: number;
}

// For categorical columns
{
  column: string;
  topValues: Array<{
    value: string;
    count: number;
    percent: number;
  }>;
  entropy: number;
}
```

### PlotConfig

```typescript
// Histogram
{
  id: string;
  type: "histogram";
  title: string;
  xColumn: string;
  data: Array<{
    bin: string;
    count: number;
  }>;
}

// Bar chart
{
  id: string;
  type: "bar";
  title: string;
  xColumn: string;
  data: Array<{
    category: string;
    count: number;
  }>;
}

// Scatter plot
{
  id: string;
  type: "scatter";
  title: string;
  xColumn: string;
  yColumn: string;
  data: Array<{
    x: number;
    y: number;
  }>;
}
```

### Message

```typescript
{
  role: "user" | "assistant" | "system";
  content: string;
  toolCalls?: Array<{
    tool: string;
    params: object;
  }>;
}
```

---

## Error Handling

### Error Response Format

```typescript
{
  error: string;           // Human-readable error message
  code?: string;           // Error code (future)
  details?: object;        // Additional error context
}
```

### HTTP Status Codes

| Code | Status | Meaning |
|------|--------|---------|
| 200 | OK | Request succeeded |
| 202 | Accepted | Request accepted, processing async |
| 400 | Bad Request | Invalid request parameters |
| 404 | Not Found | Resource doesn't exist |
| 413 | Payload Too Large | File exceeds size limit |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error |
| 503 | Service Unavailable | External service down (LLM API) |

### Common Errors

#### Invalid CSV Format

```json
{
  "error": "Invalid CSV format: missing header row"
}
```

**Cause:** CSV file doesn't have column headers

**Fix:** Add header row as first line

---

#### Dataset Not Found

```json
{
  "error": "Dataset not found"
}
```

**Cause:** Invalid dataset ID or dataset was deleted

**Fix:** Verify dataset ID, re-upload if needed

---

#### LLM API Error

```json
{
  "error": "Google AI API error: quota exceeded"
}
```

**Cause:** Gemini API rate limit hit

**Fix:** Wait 60 seconds, check API quotas

---

#### Database Connection Error

```json
{
  "error": "Database connection failed"
}
```

**Cause:** Neon database unavailable or connection string invalid

**Fix:** Verify DATABASE_URL, check Neon dashboard

---

## Rate Limits

### Current Limits

| Endpoint | Limit | Window |
|----------|-------|--------|
| `/api/upload` | 10 requests | Per minute |
| `/api/datasets/:id` | 60 requests | Per minute |
| `/api/chat` | 30 requests | Per minute |

### Rate Limit Headers (Future)

```http
X-RateLimit-Limit: 60
X-RateLimit-Remaining: 45
X-RateLimit-Reset: 1701781200
```

### Handling Rate Limits

```javascript
async function fetchWithRetry(url, options, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    const response = await fetch(url, options);
    
    if (response.status === 429) {
      const resetTime = response.headers.get('X-RateLimit-Reset');
      const delay = (parseInt(resetTime) * 1000) - Date.now();
      await new Promise(resolve => setTimeout(resolve, delay));
      continue;
    }
    
    return response;
  }
  
  throw new Error('Max retries exceeded');
}
```

---

## Examples

### Complete Upload Flow

```javascript
// 1. Upload CSV
const formData = new FormData();
formData.append('file', csvFile);

const uploadResponse = await fetch('/api/upload', {
  method: 'POST',
  body: formData
});

const { datasetId } = await uploadResponse.json();
console.log('Uploaded:', datasetId);

// 2. Poll for EDA completion
let dataset;
while (true) {
  const statusResponse = await fetch(`/api/datasets/${datasetId}`);
  dataset = await statusResponse.json();
  
  if (dataset.dataset.status === 'completed') {
    break;
  } else if (dataset.dataset.status === 'failed') {
    throw new Error('EDA failed');
  }
  
  await new Promise(resolve => setTimeout(resolve, 2000));
}

// 3. Display results
console.log('EDA Summary:', dataset.eda.summary);
console.log('AI Summary:', dataset.eda.textSummary);
```

---

### Chat Conversation

```javascript
let messages = [];
const threadId = `thread_${Date.now()}`;

async function chat(userMessage) {
  // Add user message
  messages.push({ role: 'user', content: userMessage });
  
  // Send to API
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      datasetId: '550e8400-e29b-41d4-a716-446655440000',
      threadId,
      messages
    })
  });
  
  // Process streaming response
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let assistantMessage = '';
  
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    
    const chunk = decoder.decode(value);
    const lines = chunk.split('\n');
    
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = JSON.parse(line.slice(6));
        
        if (data.type === 'token') {
          assistantMessage += data.content;
          console.log(data.content);
        } else if (data.type === 'plot') {
          console.log('Received plot:', data.config);
          // Render plot using data.config
        }
      }
    }
  }
  
  // Add assistant message to history
  messages.push({ role: 'assistant', content: assistantMessage });
  
  return assistantMessage;
}

// Usage
await chat("What's the average age?");
await chat("Show me income distribution");
await chat("What's correlated with purchases?");
```

---

### Error Handling

```javascript
async function uploadWithErrorHandling(file) {
  try {
    // Validate file size
    if (file.size > 50 * 1024 * 1024) {
      throw new Error('File exceeds 50MB limit');
    }
    
    // Validate file type
    if (!file.name.endsWith('.csv')) {
      throw new Error('Only CSV files are supported');
    }
    
    // Upload
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error);
    }
    
    return await response.json();
    
  } catch (error) {
    console.error('Upload failed:', error.message);
    
    // Show user-friendly error
    if (error.message.includes('limit')) {
      alert('File is too large. Please upload a file under 50MB.');
    } else if (error.message.includes('CSV')) {
      alert('Only CSV files are supported.');
    } else {
      alert('Upload failed. Please try again.');
    }
  }
}
```

---

## SDK (Future)

### JavaScript/TypeScript SDK

```typescript
import { DataScientistCopilot } from '@ds-copilot/sdk';

const client = new DataScientistCopilot({
  baseUrl: 'http://localhost:3000',
  apiKey: 'your_api_key' // Future auth
});

// Upload
const dataset = await client.upload(file);
console.log('Dataset ID:', dataset.id);

// Wait for EDA
await dataset.waitForEDA();

// Get results
const eda = await dataset.getEDA();
console.log('Summary:', eda.textSummary);

// Chat
const chat = dataset.createChat();
const response = await chat.send('Show histogram of age');
console.log(response);
```

---

## Versioning

**Current Version:** `v1` (implicit, no version in URL)

**Future:** `/api/v2/...` for breaking changes

---

## Changelog

| Version | Date | Changes |
|---------|------|---------|
| v1.0 | Dec 2024 | Initial release |

---

## References

- [OpenAPI Specification](https://swagger.io/specification/) - API design standard
- [Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events) - Streaming protocol
- [REST API Best Practices](https://restfulapi.net/) - API design guidelines

---

**Last Updated:** December 2024 | **Version:** 1.0.0
