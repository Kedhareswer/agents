# LangChain JavaScript - Retrieval

**Source:** https://docs.langchain.com/oss/javascript/langchain/retrieval

## Overview

Retrieval enables LLMs to access external knowledge beyond their training data. This is the foundation of Retrieval-Augmented Generation (RAG): enhancing LLM answers with context-specific information.

## Why Retrieval?

LLMs have limitations:
- **Finite context** - Can't ingest entire corpora at once
- **Static knowledge** - Training data is frozen at a point in time

## Building a Knowledge Base

A knowledge base is a repository of documents or structured data used during retrieval.

## Retrieval Pipeline

### Building Blocks

1. **Document Loaders** - Ingest data from external sources (Google Drive, Slack, Notion, etc.)
2. **Embedding Models** - Turn text into vectors for similarity search
3. **Vector Stores** - Store and search document embeddings

## From Retrieval to RAG

Basic retrieval finds relevant documents. RAG combines retrieval with generation to produce informed responses.

## RAG Architectures

### 2-Step RAG
1. Retrieve relevant documents
2. Generate response using retrieved context

### Agentic RAG
Agent decides when and how to retrieve information:
- Dynamic query formulation
- Multi-step retrieval
- Self-correction capabilities

### Hybrid RAG
Combine multiple retrieval strategies:
- Semantic search
- Keyword search
- Metadata filtering

## Tutorials

- **Semantic Search** - Basic similarity search
- **Retrieval-Augmented Generation (RAG)** - Full RAG pipeline
- **Agentic RAG with Self-Correction** - Advanced RAG with error handling

## Use Cases
- Question answering over documents
- Customer support with knowledge bases
- Research assistants
- Documentation search
- Enterprise knowledge management
