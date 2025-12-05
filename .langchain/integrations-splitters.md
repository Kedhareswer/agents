# LangChain JavaScript - Text Splitters Integrations

**Source:** https://docs.langchain.com/oss/javascript/integrations/splitters

## Overview

Text splitters break large documents into smaller chunks suitable for embedding and retrieval. Proper splitting is crucial for effective RAG systems.

## Splitter Categories

### 1. Text Structure-based

**RecursiveCharacterTextSplitter** (Recommended)
- Attempts to keep larger units (paragraphs) intact
- If a unit exceeds chunk size, moves to next level (sentences)
- Continues down to word level if necessary
- Preserves logical organization

```javascript
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 100,
  chunkOverlap: 0
});

const texts = splitter.splitText(document);
```

### 2. Length-based

**Benefits:**
- Straightforward implementation
- Consistent chunk sizes
- Easily adaptable to model requirements

**Token-based Splitting:**
Splits based on token count (useful for LLM context limits):

```javascript
import { TokenTextSplitter } from "@langchain/textsplitters";

const splitter = new TokenTextSplitter({
  encodingName: "cl100k_base",
  chunkSize: 100,
  chunkOverlap: 0
});

const texts = splitter.splitText(document);
```

**Character-based Splitting:**
Splits based on character count for consistency.

### 3. Document Structure-based

**Benefits:**
- Preserves logical document organization
- Maintains context within each chunk
- More effective for retrieval and summarization

**Code Splitting:**
Special handling for source code files.

## Key Parameters

- **chunkSize** - Maximum size of each chunk
- **chunkOverlap** - Overlap between consecutive chunks (helps maintain context)
- **encodingName** - Tokenizer to use (for token-based splitting)

## Use Cases
- Preparing documents for vector stores
- RAG pipeline preprocessing
- Document summarization
- Code analysis
- Large document processing
