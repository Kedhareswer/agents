# LangChain JavaScript - Vector Stores Integrations

**Source:** https://docs.langchain.com/oss/javascript/integrations/vectorstores

## Overview

Vector stores are databases optimized for storing and searching document embeddings. They enable semantic similarity search, which is fundamental to RAG systems.

## Interface

All vector stores implement these core methods:
- **addDocuments** - Add documents to the store
- **delete** - Remove stored documents by ID
- **similaritySearch** - Query for semantically similar documents

## Basic Usage

### Initialization

```javascript
import { OpenAIEmbeddings } from "@langchain/openai";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";

const embeddings = new OpenAIEmbeddings({
  model: "text-embedding-3-small",
});

const vectorStore = new MemoryVectorStore(embeddings);
```

### Adding Documents

```javascript
import { Document } from "@langchain/core/documents";

const document = new Document({
  pageContent: "Hello world",
});

await vectorStore.addDocuments([document]);
```

### Deleting Documents

```javascript
await vectorStore.delete({
  filter: { pageContent: "Hello world" },
});
```

### Similarity Search

```javascript
const results = await vectorStore.similaritySearch("Hello world", 10);
```

**Parameters:**
- **k** - Number of results to return
- **filter** - Conditional filtering based on metadata

### Metadata Filtering

```javascript
vectorStore.similaritySearch("query", 2, { source: "tweets" });
```

## Similarity Metrics

- Cosine similarity
- Euclidean distance
- Dot product

## Top Integrations

### Cloud/Managed
- **Pinecone** - Managed vector database
- **Weaviate** - AI-native vector database
- **Qdrant** - Vector similarity search
- **Milvus** - Scalable similarity search
- **Chroma** - AI-native embedding database

### Database Extensions
- **PGVector** - PostgreSQL extension
- **Azure AI Search** - Microsoft's search service
- **Elasticsearch** - Search and analytics
- **MongoDB Atlas** - Document database with vector search
- **Redis** - In-memory data store

### Local/Lightweight
- **MemoryVectorStore** - In-memory (development)
- **Faiss** - Facebook's similarity search
- **HNSWLib** - Approximate nearest neighbors
- **LanceDB** - Embedded vector database

### Cloud Providers
- **Azure Cosmos DB** - Microsoft's distributed database
- **Google Cloud SQL** - Managed PostgreSQL
- **Supabase** - Open source Firebase alternative
- **Vercel Postgres** - Serverless Postgres

## All Supported Vector Stores

AnalyticDB, Astra DB, Azion EdgeSQL, Azure AI Search, Azure Cosmos DB (MongoDB/NoSQL), Cassandra, Chroma, ClickHouse, CloseVector, Cloudflare Vectorize, Convex, Couchbase, Elasticsearch, Faiss, Google Cloud SQL, Google Vertex AI, SAP HANA, HNSWLib, LanceDB, libSQL, MariaDB, Memory, Milvus, Momento, MongoDB Atlas, MyScale, Neo4j, Neon Postgres, OpenSearch, PGVector, Pinecone, Prisma, Qdrant, Redis, Rockset, SingleStore, Supabase, Tigris, Turbopuffer, TypeORM, Typesense, Upstash, USearch, Vectara, Vercel Postgres, Voy, Weaviate, Xata, Zep

## Use Cases
- Semantic search
- RAG systems
- Recommendation engines
- Duplicate detection
- Clustering and classification
