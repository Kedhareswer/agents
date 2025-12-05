# Data Scientist Copilot Documentation

Welcome to the comprehensive documentation for the **Data Scientist Copilot** - an AI-powered data analysis platform that transforms CSV uploads into actionable insights.

---

## 📚 Documentation Index

### Getting Started
- **[Installation Guide](./installation.md)** - Step-by-step setup instructions
- **[Quickstart Tutorial](./quickstart.md)** - Get up and running in 5 minutes
- **[Architecture Overview](./architecture.md)** - System design and components

### Core Documentation
- **[API Reference](./api-reference.md)** - Complete API endpoint documentation
- **[Agent Architecture](../AGENTS.md)** - Deep dive into AI agents and workflows
- **[Database Schema](./database-schema.md)** - Data models and relationships

### Advanced Topics
- **[Development Guide](./development.md)** - Contributing and extending the platform
- **[Deployment Guide](./deployment.md)** - Production deployment strategies
- **[Performance Tuning](./performance.md)** - Optimization techniques

---

## 🎯 What is Data Scientist Copilot?

A production-ready AI platform that combines:

- **Automated EDA** → Upload CSV, get instant exploratory data analysis
- **AI Chat Interface** → Interactive Q&A with a senior data scientist persona
- **Smart Visualizations** → Auto-generated and custom plots
- **Best Practices** → Built-in data science workflows and recommendations

### Key Features

| Feature | Description |
|---------|-------------|
| 🤖 **Multi-Agent System** | LangGraph workflows + ReAct chat agent |
| 📊 **Instant Analysis** | Automatic statistics, correlations, quality checks |
| 💬 **Expert Guidance** | AI data scientist powered by Google Gemini |
| 📈 **Rich Visualizations** | Histograms, bar charts, scatter plots |
| 💾 **Persistent Storage** | Neon Postgres for datasets and analysis |
| ⚡ **Real-time Streaming** | Live updates during analysis and chat |

---

## 🏗️ Architecture Overview

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[Next.js 14 + React]
        COMP[Components<br/>Upload, Chat, Plots, EDA]
    end
    
    subgraph "API Layer"
        UPLOAD_API[POST /api/upload]
        CHAT_API[POST /api/chat]
        DATASET_API[GET /api/datasets/:id]
    end
    
    subgraph "Agent Layer"
        EDA_AGENT[EDA Workflow Agent<br/>LangGraph State Machine]
        CHAT_AGENT[Chat Agent<br/>ReAct Pattern]
    end
    
    subgraph "Data Layer"
        PROFILER[Data Profiler<br/>Statistics Engine]
        DB[(Neon Postgres<br/>Drizzle ORM)]
    end
    
    subgraph "AI Layer"
        GEMINI[Google Gemini 1.5 Flash<br/>LangChain Integration]
    end
    
    UI --> UPLOAD_API
    UI --> CHAT_API
    UI --> DATASET_API
    
    UPLOAD_API --> EDA_AGENT
    CHAT_API --> CHAT_AGENT
    DATASET_API --> DB
    
    EDA_AGENT --> PROFILER
    EDA_AGENT --> GEMINI
    EDA_AGENT --> DB
    
    CHAT_AGENT --> GEMINI
    CHAT_AGENT --> DB
    CHAT_AGENT --> PROFILER
    
    style UI fill:#e3f2fd
    style EDA_AGENT fill:#fff3e0
    style CHAT_AGENT fill:#e8f5e9
    style GEMINI fill:#fce4ec
```

---

## 🚀 Quick Start

### 1. Prerequisites

- Node.js 20+
- Neon Database account ([neon.tech](https://neon.tech))
- Google AI Studio API key ([aistudio.google.com](https://aistudio.google.com))

### 2. Installation

```bash
# Clone and install
npm install --legacy-peer-deps

# Configure environment
cp .env.example .env.local
# Edit .env.local with your credentials

# Setup database
npx drizzle-kit generate
npx drizzle-kit push

# Start development server
npm run dev
```

### 3. Upload Your First Dataset

1. Open http://localhost:3000
2. Drag and drop a CSV file
3. Wait for automatic EDA (~30-60 seconds)
4. Explore results and chat with the AI

See the [Quickstart Guide](./quickstart.md) for detailed instructions.

---

## 📦 Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first styling
- **Recharts** - Data visualization library
- **Lucide React** - Icon system

### AI/ML
- **LangChain** - Agent framework and tools
- **LangGraph** - State machine workflows
- **Google Gemini** - LLM for reasoning and generation
- **@langchain/google-genai** - Gemini integration

### Backend
- **Next.js API Routes** - Serverless functions
- **Neon Postgres** - Serverless PostgreSQL
- **Drizzle ORM** - Type-safe database queries
- **PapaParse** - CSV parsing
- **simple-statistics** - Statistical computations

---

## 📊 Use Cases

### 1. Exploratory Data Analysis
Upload any CSV and instantly get:
- Column types and distributions
- Missing value analysis
- Correlation matrices
- Outlier detection
- Auto-generated visualizations

### 2. Interactive Data Science Mentorship
Ask the AI:
- "What columns have the most predictive power?"
- "Show me the distribution of customer ages"
- "How should I handle missing values?"
- "Recommend feature engineering steps"

### 3. Data Quality Assessment
Automatically detect:
- Missing data patterns
- Data type inconsistencies
- Outliers and anomalies
- Cardinality issues
- Correlation insights

### 4. Visualization Generation
Request custom plots:
- "Plot age vs income scatter"
- "Show histogram of transaction amounts"
- "Bar chart of top 10 categories"

---

## 🔧 Configuration

### Environment Variables

| Variable | Description | Required | Example |
|----------|-------------|----------|---------|
| `DATABASE_URL` | Neon Postgres connection string | ✅ Yes | `postgresql://user:pass@host/db` |
| `GOOGLE_API_KEY` | Google AI Studio API key | ✅ Yes | `AIzaSy...` |
| `NODE_ENV` | Environment (development/production) | ❌ No | `production` |

### File Upload Limits

- **Max file size:** 50MB
- **Accepted formats:** CSV only
- **Sample size:** 10,000 rows stored for instant analysis
- **Full dataset:** Available for batch processing (future)

---

## 🤝 Contributing

We welcome contributions! Please see the [Development Guide](./development.md) for:

- Setting up development environment
- Code style and conventions
- Testing requirements
- Pull request process

### Areas for Contribution

- [ ] Additional plot types (box plots, heatmaps, etc.)
- [ ] More LangChain tools (feature engineering, data cleaning)
- [ ] Support for additional file formats (Excel, Parquet)
- [ ] Enhanced data profiling (seasonality, trends)
- [ ] Multi-user authentication and dataset sharing

---

## 🐛 Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| **Database connection failed** | Verify `DATABASE_URL` in `.env.local` and run `npx drizzle-kit push` |
| **Google AI API error** | Check API key validity and quota at [aistudio.google.com](https://aistudio.google.com) |
| **CSV upload fails** | Ensure file has headers, is valid CSV, and under 50MB |
| **Module not found** | Run `npm install --legacy-peer-deps` again |
| **EDA stuck in "pending"** | Check server logs, database connection, and API key |

See the [Troubleshooting Guide](./troubleshooting.md) for more help.

---

## 📖 Learn More

### External Resources

- **LangChain Docs:** [python.langchain.com](https://python.langchain.com)
- **LangGraph Guide:** [langchain-ai.github.io/langgraph](https://langchain-ai.github.io/langgraph/)
- **Gemini API:** [ai.google.dev/docs](https://ai.google.dev/docs)
- **Next.js Docs:** [nextjs.org/docs](https://nextjs.org/docs)
- **Drizzle ORM:** [orm.drizzle.team](https://orm.drizzle.team)

### Internal Documentation

- **[Agent Architecture](../AGENTS.md)** - Deep dive into AI agents
- **[Database Schema](./database-schema.md)** - Data models
- **[API Reference](./api-reference.md)** - Complete API docs

---

## 📄 License

MIT License - see [LICENSE](../LICENSE) file for details.

---

## 🙏 Acknowledgments

Built with:
- [LangChain](https://langchain.com) - Agent framework
- [Google Gemini](https://deepmind.google/technologies/gemini/) - LLM
- [Neon](https://neon.tech) - Serverless Postgres
- [Next.js](https://nextjs.org) - React framework
- [Vercel](https://vercel.com) - Deployment platform

---

## 📞 Support

- **Issues:** [GitHub Issues](https://github.com/yourusername/data-scientist-copilot/issues)
- **Discussions:** [GitHub Discussions](https://github.com/yourusername/data-scientist-copilot/discussions)
- **Email:** support@example.com

---

**Last Updated:** December 2024 | **Version:** 0.1.0
