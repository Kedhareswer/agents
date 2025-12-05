# Installation Guide

Complete step-by-step instructions for setting up the Data Scientist Copilot on your local machine and deploying to production.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Local Development Setup](#local-development-setup)
3. [Environment Configuration](#environment-configuration)
4. [Database Setup](#database-setup)
5. [Running the Application](#running-the-application)
6. [Troubleshooting](#troubleshooting)
7. [Production Deployment](#production-deployment)

---

## Prerequisites

### Required Software

| Software | Version | Download | Purpose |
|----------|---------|----------|---------|
| **Node.js** | 20.x or higher | [nodejs.org](https://nodejs.org) | JavaScript runtime |
| **npm** | 10.x or higher | Included with Node.js | Package manager |
| **Git** | Latest | [git-scm.com](https://git-scm.com) | Version control |

### Required Accounts

1. **Neon Database**
   - Sign up: [neon.tech](https://neon.tech)
   - Free tier includes 10GB storage
   - Get connection string from dashboard

2. **Google AI Studio**
   - Access: [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
   - Free tier includes 60 requests/minute
   - Create and copy API key

### Verify Installation

```bash
# Check Node.js version
node --version
# Expected: v20.x.x or higher

# Check npm version
npm --version
# Expected: 10.x.x or higher

# Check Git version
git --version
# Expected: git version 2.x.x
```

---

## Local Development Setup

### Step 1: Clone Repository

```bash
# Clone the repository
git clone https://github.com/yourusername/data-scientist-copilot.git

# Navigate to project directory
cd data-scientist-copilot

# Verify files
ls -la
# Should see: app/, components/, lib/, package.json, etc.
```

### Step 2: Install Dependencies

```bash
# Install all packages
npm install --legacy-peer-deps

# Why --legacy-peer-deps?
# Some LangChain packages have peer dependency conflicts
# This flag resolves them automatically
```

**Expected output:**
```
added 324 packages, and audited 325 packages in 45s

68 packages are looking for funding
  run `npm fund` for details

found 0 vulnerabilities
```

### Step 3: Verify Installation

```bash
# List installed packages
npm list --depth=0

# Should see:
# ├── @langchain/core@1.1.3
# ├── @langchain/google-genai@2.0.3
# ├── @langchain/langgraph@1.0.4
# ├── drizzle-orm@0.45.0
# ├── next@16.0.7
# └── ...
```

---

## Environment Configuration

### Step 1: Create Environment File

```bash
# Copy example file
cp .env.example .env.local

# The file should be named .env.local (NOT .env or .env.development)
```

### Step 2: Get Neon Database Connection String

**In Neon Dashboard:**

1. Go to [neon.tech/projects](https://neon.tech/projects)
2. Create a new project or select existing
3. Click "Connection Details"
4. Copy the connection string

**Format:**
```
postgresql://username:password@ep-example-12345.us-east-2.aws.neon.tech/neondb?sslmode=require
```

### Step 3: Get Google AI Studio API Key

**In Google AI Studio:**

1. Go to [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Click "Create API Key"
3. Select or create a Google Cloud project
4. Copy the generated key

**Format:**
```
AIzaSyAa1234567890abcdefGHIJKLMNOPQRSTUVW
```

### Step 4: Configure `.env.local`

Edit `.env.local` with your credentials:

```env
# Neon Database Connection
DATABASE_URL=postgresql://username:password@ep-example-12345.us-east-2.aws.neon.tech/neondb?sslmode=require

# Google AI Studio API Key
GOOGLE_API_KEY=AIzaSyAa1234567890abcdefGHIJKLMNOPQRSTUVW

# Optional: Environment
NODE_ENV=development
```

**Security Notes:**
- ✅ `.env.local` is in `.gitignore` (won't be committed)
- ✅ Never commit API keys to Git
- ✅ Use different keys for development and production

### Step 5: Verify Configuration

```bash
# Check if .env.local exists and has content
cat .env.local

# Should output your environment variables
# If you see "No such file or directory", create the file
```

---

## Database Setup

### Understanding the Setup Process

```mermaid
flowchart LR
    SCHEMA[Define Schema<br/>lib/db/schema.ts] --> GENERATE[Generate Migration<br/>drizzle-kit generate]
    GENERATE --> PUSH[Push to Database<br/>drizzle-kit push]
    PUSH --> VERIFY[Verify Tables<br/>Check Neon dashboard]
    
    style GENERATE fill:#fff3e0
    style PUSH fill:#c8e6c9
    style VERIFY fill:#e1f5fe
```

### Step 1: Generate Database Migration

```bash
# Generate migration files from schema
npx drizzle-kit generate

# This reads lib/db/schema.ts and creates SQL migration files
```

**Expected output:**
```
Reading config file at: drizzle.config.ts
Generating migrations...
✔ Generated migration file: drizzle/0000_initial.sql
Done!
```

**What happened:**
- Drizzle analyzed `lib/db/schema.ts`
- Created SQL DDL statements
- Saved to `drizzle/` folder (git-ignored)

### Step 2: Push Schema to Database

```bash
# Apply migrations to Neon database
npx drizzle-kit push

# This executes SQL against your DATABASE_URL
```

**Expected output:**
```
Reading config file at: drizzle.config.ts
Connecting to database...
✔ Pushing schema changes...
✔ Created table: datasets
✔ Created table: eda_runs
✔ Created table: chat_sessions
✔ Created table: chat_messages
✔ Created table: checkpoints
Done!
```

### Step 3: Verify Tables Created

**In Neon Dashboard:**

1. Go to your project
2. Click "Tables" tab
3. Verify these tables exist:
   - `datasets`
   - `eda_runs`
   - `chat_sessions`
   - `chat_messages`
   - `checkpoints`

**Or use SQL Console:**

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public';
```

### Step 4: Test Database Connection

Create a test script `test-db.js`:

```javascript
const { neon } = require('@neondatabase/serverless');

const sql = neon(process.env.DATABASE_URL);

async function test() {
  const result = await sql`SELECT NOW()`;
  console.log('Database connection successful!');
  console.log('Current time:', result[0].now);
}

test();
```

Run:
```bash
node test-db.js
# Should output: Database connection successful!
```

---

## Running the Application

### Development Server

```bash
# Start Next.js development server
npm run dev

# Server starts on http://localhost:3000
```

**Expected output:**
```
> data-scientist-copilot@0.1.0 dev
> next dev

  ▲ Next.js 16.0.7
  - Local:        http://localhost:3000
  - Environments: .env.local

 ✓ Ready in 2.1s
```

### Verify Application Running

1. **Open browser:** http://localhost:3000
2. **Check homepage:** Should see upload interface
3. **Open browser console:** Check for errors (F12)

### Development Workflow

```mermaid
flowchart LR
    EDIT[Edit Code] --> SAVE[Save File]
    SAVE --> HMR[Hot Module Reload<br/>Auto-refresh]
    HMR --> TEST[Test Changes]
    TEST --> EDIT
    
    style HMR fill:#c8e6c9
```

**Features:**
- ⚡ Hot module reload (instant updates)
- 🐛 Error overlay in browser
- 📊 Server logs in terminal
- 🔧 TypeScript type checking

### Available Scripts

| Command | Purpose | When to Use |
|---------|---------|-------------|
| `npm run dev` | Start development server | Daily development |
| `npm run build` | Build production bundle | Before deployment |
| `npm run start` | Start production server | Test production build locally |
| `npm run lint` | Run ESLint | Before committing code |

---

## Troubleshooting

### Common Issues

#### 1. Database Connection Failed

**Error:**
```
Error: connect ECONNREFUSED
at Database connection failed
```

**Solutions:**

1. **Verify DATABASE_URL:**
   ```bash
   echo $DATABASE_URL
   # Should output your connection string
   ```

2. **Check .env.local location:**
   ```bash
   ls -la | grep .env
   # Should show .env.local in root directory
   ```

3. **Test connection:**
   ```bash
   npx drizzle-kit push
   # Should connect successfully
   ```

4. **Check Neon dashboard:**
   - Verify project is active
   - Check if database was paused (free tier)
   - Confirm connection string is correct

---

#### 2. Google AI API Errors

**Error:**
```
Error: 429 Resource exhausted
at Google AI API call failed
```

**Solutions:**

1. **Verify API key:**
   ```bash
   echo $GOOGLE_API_KEY
   # Should output: AIzaSy...
   ```

2. **Check quota:**
   - Go to [aistudio.google.com](https://aistudio.google.com)
   - View "API Usage"
   - Free tier: 60 requests/minute

3. **Test API key:**
   ```bash
   curl -H "Content-Type: application/json" \
        -d '{"contents":[{"parts":[{"text":"Hello"}]}]}' \
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=$GOOGLE_API_KEY"
   ```

---

#### 3. Module Not Found Errors

**Error:**
```
Error: Cannot find module '@langchain/core'
```

**Solution:**

```bash
# Remove node_modules and lock file
rm -rf node_modules package-lock.json

# Reinstall
npm install --legacy-peer-deps

# Verify installation
npm list @langchain/core
```

---

#### 4. Port Already in Use

**Error:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solutions:**

1. **Find process using port 3000:**
   ```bash
   # macOS/Linux
   lsof -ti:3000

   # Windows
   netstat -ano | findstr :3000
   ```

2. **Kill process:**
   ```bash
   # macOS/Linux
   kill -9 $(lsof -ti:3000)

   # Windows (replace PID with actual process ID)
   taskkill /PID <PID> /F
   ```

3. **Use different port:**
   ```bash
   PORT=3001 npm run dev
   ```

---

#### 5. TypeScript Errors

**Error:**
```
Type error: Property 'xyz' does not exist on type 'ABC'
```

**Solutions:**

1. **Regenerate Next.js types:**
   ```bash
   rm next-env.d.ts
   npm run dev
   # Automatically regenerates
   ```

2. **Check TypeScript version:**
   ```bash
   npm list typescript
   # Should be version 5.x
   ```

3. **Clear TypeScript cache:**
   ```bash
   rm -rf .next/
   npm run dev
   ```

---

#### 6. CSV Upload Fails

**Error:**
```
Error: Invalid CSV format
```

**Solutions:**

1. **Verify CSV format:**
   - Must have header row
   - Comma-separated values
   - Valid UTF-8 encoding

2. **Check file size:**
   - Max 50MB
   - For larger files, sample first 50MB

3. **Test with example CSV:**
   ```csv
   name,age,city
   Alice,28,NYC
   Bob,35,SF
   Charlie,42,Austin
   ```

---

### Debug Mode

Enable detailed logging:

```bash
# Set debug environment variable
DEBUG=* npm run dev

# Or specific namespaces
DEBUG=drizzle:*,langchain:* npm run dev
```

---

## Production Deployment

### Deploy to Vercel

#### Prerequisites

- GitHub account
- Code pushed to GitHub repository
- Vercel account ([vercel.com](https://vercel.com))

#### Deployment Steps

```mermaid
flowchart LR
    PUSH[Push to GitHub] --> IMPORT[Import to Vercel]
    IMPORT --> CONFIG[Configure Environment]
    CONFIG --> DEPLOY[Deploy]
    DEPLOY --> VERIFY[Verify Live]
    
    style CONFIG fill:#fff3e0
    style DEPLOY fill:#c8e6c9
```

**Step 1: Push to GitHub**

```bash
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/data-scientist-copilot.git
git push -u origin main
```

**Step 2: Import to Vercel**

1. Go to [vercel.com/new](https://vercel.com/new)
2. Select "Import Git Repository"
3. Choose your repository
4. Configure project:
   - **Framework Preset:** Next.js
   - **Root Directory:** `./`
   - **Build Command:** `npm run build`
   - **Output Directory:** `.next`

**Step 3: Add Environment Variables**

In Vercel dashboard:

1. Go to **Settings** → **Environment Variables**
2. Add:
   - `DATABASE_URL` → Your Neon production connection string
   - `GOOGLE_API_KEY` → Your Google AI API key
   - `NODE_ENV` → `production`

**Step 4: Deploy**

Click **Deploy**. Vercel will:
- Install dependencies
- Run build command
- Deploy to edge network
- Provide production URL

**Step 5: Verify Deployment**

1. Visit your Vercel URL (e.g., `https://your-app.vercel.app`)
2. Test CSV upload
3. Check EDA workflow
4. Test chat functionality

---

### Environment-Specific Configuration

| Environment | DATABASE_URL | GOOGLE_API_KEY | NODE_ENV |
|-------------|--------------|----------------|----------|
| **Development** | Neon dev database | Dev API key | `development` |
| **Production** | Neon prod database | Prod API key | `production` |

**Best Practice:** Use separate Neon databases and API keys for dev/prod.

---

### Post-Deployment Checklist

- [ ] Test file upload (max 50MB)
- [ ] Verify EDA completes successfully
- [ ] Test chat agent responses
- [ ] Check database tables populated
- [ ] Monitor Vercel logs for errors
- [ ] Verify API rate limits (Gemini)
- [ ] Test on mobile devices
- [ ] Check HTTPS enabled

---

### Continuous Deployment

Once connected to Vercel:

1. **Push to GitHub** → Automatic deployment
2. **Preview deployments** → Every pull request
3. **Production deployment** → Merge to `main`

```bash
# Development workflow
git checkout -b feature/new-plot-type
# Make changes
git commit -m "Add box plot support"
git push origin feature/new-plot-type
# Create PR → Vercel generates preview URL
# Merge PR → Automatic production deployment
```

---

## Next Steps

After successful installation:

1. **[Quickstart Tutorial](./quickstart.md)** - Upload your first dataset
2. **[API Reference](./api-reference.md)** - Understand the API
3. **[Development Guide](./development.md)** - Extend the platform

---

## Support

If you encounter issues not covered here:

1. **Check logs:**
   ```bash
   # Development
   Check terminal where `npm run dev` is running
   
   # Production (Vercel)
   Dashboard → Functions → View Logs
   ```

2. **GitHub Issues:** [github.com/yourusername/data-scientist-copilot/issues](https://github.com/yourusername/data-scientist-copilot/issues)

3. **Documentation:** [Full docs](./README.md)

---

**Last Updated:** December 2024
