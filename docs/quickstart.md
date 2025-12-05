# Quickstart Guide

Get up and running with the Data Scientist Copilot in 5 minutes. This guide walks you through uploading your first dataset, exploring EDA results, and interacting with the AI chat agent.

---

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Upload Your First Dataset](#upload-your-first-dataset)
3. [Explore EDA Results](#explore-eda-results)
4. [Chat with the AI](#chat-with-the-ai)
5. [Common Tasks](#common-tasks)
6. [Example Datasets](#example-datasets)
7. [Next Steps](#next-steps)

---

## Prerequisites

Before starting, ensure you have:

- ✅ Completed [Installation Guide](./installation.md)
- ✅ Development server running (`npm run dev`)
- ✅ Browser open to http://localhost:3000
- ✅ A CSV file to analyze (or use our example below)

---

## Upload Your First Dataset

### Step 1: Access the Upload Interface

```mermaid
flowchart LR
    OPEN[Open Browser<br/>localhost:3000] --> LAND[Landing Page<br/>Upload Interface]
    LAND --> READY[Ready to Upload]
    
    style READY fill:#c8e6c9
```

Navigate to http://localhost:3000. You'll see:

- **Upload area** (drag-and-drop or click)
- **File requirements** (CSV, max 50MB)
- **Recent datasets** (if any)

### Step 2: Prepare Your CSV

**Requirements:**
- ✅ CSV format
- ✅ Header row with column names
- ✅ Under 50MB
- ✅ Valid UTF-8 encoding

**Example CSV** (`customers.csv`):

```csv
customer_id,age,income,purchases,region,satisfaction
1,28,65000,12,Northeast,4.5
2,35,82000,18,West,4.8
3,42,95000,24,South,4.2
4,31,72000,15,Northeast,4.6
5,29,68000,10,West,4.1
6,38,88000,20,South,4.7
7,45,105000,28,Northeast,4.9
8,33,78000,16,West,4.4
9,40,92000,22,South,4.3
10,27,62000,8,Northeast,3.9
```

[Download example CSV](../examples/customers.csv)

### Step 3: Upload the File

**Method 1: Drag and Drop**

1. Drag `customers.csv` onto the upload area
2. File will highlight when over drop zone
3. Release to upload

**Method 2: Click to Select**

1. Click "Choose File" or upload area
2. Select `customers.csv` from file browser
3. Click "Open"

**Visual Feedback:**

```mermaid
stateDiagram-v2
    [*] --> Idle: Ready
    Idle --> Uploading: File dropped
    Uploading --> Processing: Upload complete
    Processing --> Analyzing: EDA started
    Analyzing --> Complete: Analysis done
    Complete --> [*]
    
    Uploading: Uploading... (progress bar)
    Processing: Processing dataset...
    Analyzing: Running EDA (30-60s)
    Complete: Results ready!
```

### Step 4: Wait for EDA

**Timeline:**

| Time | Status | What's Happening |
|------|--------|------------------|
| 0s | Upload complete | Dataset stored in database |
| 1-5s | Processing | CSV parsing, column detection |
| 5-30s | Running EDA | Statistics, correlations, plots |
| 30-60s | Generating summary | AI analysis via Gemini |
| 60s+ | Complete | Results ready |

**Progress Indicators:**
- Spinner animation
- Status message: "Analyzing your dataset..."
- Auto-redirect when complete

---

## Explore EDA Results

### Overview Section

Once EDA completes, you'll see:

#### Dataset Summary

```
┌─────────────────────────────────┐
│ customers.csv                    │
│ ─────────────────────────────── │
│ Rows: 10,000                     │
│ Columns: 6                       │
│ Status: ✅ Completed             │
│ Uploaded: Dec 5, 2024 2:30 PM   │
└─────────────────────────────────┘
```

#### Column Information

| Column | Type | Missing | Unique | Summary |
|--------|------|---------|--------|---------|
| `customer_id` | Numeric | 0% | 10,000 | ID (1 to 10000) |
| `age` | Numeric | 2% | 45 | Mean: 34.5, Std: 8.2 |
| `income` | Numeric | 5% | 8,523 | Mean: $78,450 |
| `purchases` | Numeric | 0% | 35 | Mean: 16.7 |
| `region` | Categorical | 0% | 4 | Northeast (35%), West (28%), ... |
| `satisfaction` | Numeric | 1% | 11 | Mean: 4.4, Range: 1-5 |

### Statistical Analysis

#### Descriptive Statistics

**Numeric Columns:**

```
age:
  Mean:     34.5
  Median:   33.0
  Std Dev:  8.2
  Min:      18
  Max:      65
  Q25:      28
  Q75:      42
```

**Categorical Columns:**

```
region:
  Unique values: 4
  Most common:   Northeast (3,500 rows, 35%)
  Entropy:       1.94 (high diversity)
```

#### Correlation Matrix

```
                age    income  purchases  satisfaction
age            1.00     0.82       0.65          0.12
income         0.82     1.00       0.78          0.25
purchases      0.65     0.78       1.00          0.42
satisfaction   0.12     0.25       0.42          1.00
```

**Key Insight:** Strong correlation (0.78) between income and purchases.

### Visualizations

#### Default Plots Generated

**1. Histogram: Age Distribution**

```
Count
  │
400 │     ███
  │   █████████
  │ ███████████████
  │ ███████████████████
  │ ███████████████████
  └─────────────────────── Age
    18  25  35  45  55  65
```

**2. Bar Chart: Region Counts**

```
Count
  │
3500│ ███
  │ ███
  │ ███              ███
2800│ ███     ███    ███
  │ ███     ███    ███    ███
  └──────────────────────────
    NE      W       S       MW
```

**3. Scatter Plot: Income vs Purchases**

```
Purchases
  │                    •
30│              •  •    •
  │        •  •    •  • •
20│    •  •    •  •    •
  │ •  •    •  •  •
10│ •  •  •  •
  └────────────────────────
   50K   70K   90K   110K
            Income
```

### AI-Generated Summary

**Example output:**

> **Dataset Analysis Summary**
> 
> This customer dataset contains 10,000 records with 6 features. Key observations:
> 
> 1. **Data Quality:** High quality with minimal missing values (< 5% across all columns). No duplicate customer IDs detected.
> 
> 2. **Customer Demographics:** Age ranges from 18-65 with mean of 34.5 years. Income shows healthy distribution ($50K-$120K) with slight right skew.
> 
> 3. **Purchase Behavior:** Strong positive correlation (0.78) between income and purchase frequency suggests income-driven purchasing patterns. Average customer makes 16.7 purchases annually.
> 
> 4. **Regional Distribution:** Northeast region dominates (35%), followed by West (28%), South (22%), and Midwest (15%). Consider regional marketing strategies.
> 
> 5. **Satisfaction Scores:** Average satisfaction of 4.4/5.0 is healthy. Notable correlation (0.42) between purchases and satisfaction indicates engaged customers are happier.
> 
> **Recommended Next Steps:**
> - Segment customers by income brackets for targeted campaigns
> - Investigate why Midwest has lower representation
> - Analyze satisfaction drivers beyond purchase frequency
> - Check for seasonal trends in purchase behavior

---

## Chat with the AI

### Starting a Conversation

Scroll down to the **Chat Panel**. You'll see:

```
┌────────────────────────────────────┐
│ 💬 Chat with AI Data Scientist     │
├────────────────────────────────────┤
│                                    │
│ [Empty conversation]               │
│                                    │
│ Type your question...              │
│ ──────────────────────────── [>]  │
└────────────────────────────────────┘
```

### Example Conversations

#### Conversation 1: Understanding Your Data

**You:**
```
What are the key characteristics of this dataset?
```

**AI (uses `get_dataset_info` tool):**
```
Let me analyze your dataset...

Your dataset contains 10,000 customer records with 6 features:

**Numeric columns (4):**
- customer_id: Unique identifier (1-10,000)
- age: Customer age (18-65, mean 34.5)
- income: Annual income ($50K-$120K, mean $78K)
- purchases: Annual purchase count (0-35, mean 16.7)

**Categorical columns (1):**
- region: Geographic region (4 categories)

**Key Insights:**
1. High-quality data (< 5% missing across all columns)
2. Strong income-purchase correlation (0.78)
3. Regional imbalance (Northeast 35%, Midwest 15%)
4. Customer satisfaction is above average (4.4/5)

Would you like me to dive deeper into any specific aspect?
```

---

#### Conversation 2: Requesting Visualizations

**You:**
```
Show me a histogram of the income distribution
```

**AI (uses `generate_plot` tool):**
```
Creating income distribution visualization...

[Histogram renders here]

The income distribution shows:
- Roughly normal distribution centered around $78K
- Slight right skew indicating some high earners
- Most customers (68%) fall in the $65K-$90K range
- A small segment (5%) earns above $100K - potential VIP target

This suggests a middle-income customer base with opportunity for premium offerings.
```

---

#### Conversation 3: Data Science Guidance

**You:**
```
How should I approach building a churn prediction model for these customers?
```

**AI (uses `recommend_next_steps` tool):**
```
Great question! Here's a structured approach for customer churn prediction:

**1. Data Preparation**
- Handle missing values in age (2%), income (5%), and satisfaction (1%)
- Create feature: customer_lifetime_value = income * purchases
- Encode region as one-hot features
- Consider temporal features if you have purchase dates

**2. Feature Engineering**
- Income-to-satisfaction ratio (engagement indicator)
- Purchases per year of tenure (activity rate)
- Standardize age and income (different scales)
- Regional dummy variables

**3. Model Selection**
Since you have ~10K rows and mixed numeric/categorical features, I recommend:
- Start with Logistic Regression (baseline, interpretable)
- Try Random Forest (handles non-linearity, feature importance)
- Consider XGBoost (often best performance)

**4. Evaluation Strategy**
- Stratified 80/20 train/test split
- Use precision-recall for imbalanced churn (if applicable)
- Track F1-score, AUC-ROC
- Feature importance analysis

**5. Key Correlations to Leverage**
Your data shows income-purchase correlation (0.78) and purchase-satisfaction correlation (0.42). These relationships suggest:
- Low-income + low-purchase customers are at-risk
- High satisfaction correlates with retention

**Next Steps:**
1. Define churn (e.g., no purchases in 6 months)
2. Check class balance (churned vs retained)
3. Create temporal features from purchase history
4. Start with logistic regression baseline

Would you like me to help with any specific step?
```

---

### Advanced Chat Examples

#### Requesting Multiple Plots

**You:**
```
Create a scatter plot of age vs income, and then show me top 5 regions by customer count
```

**AI:**
```
I'll create both visualizations for you.

[Scatter plot renders]

The age-income scatter plot reveals:
- Strong positive correlation (0.82)
- Linear relationship: older customers tend to have higher income
- Some outliers: young high-earners and older low-earners

[Bar chart renders]

Top regions by customer count:
1. Northeast: 3,500 customers (35%)
2. West: 2,800 customers (28%)
3. South: 2,200 customers (22%)
4. Midwest: 1,500 customers (15%)

**Strategic Implication:** Northeast dominance suggests strong market presence there, but Midwest is underserved - potential expansion opportunity.
```

---

## Common Tasks

### Task 1: Check for Missing Values

**Question:**
```
Which columns have missing values?
```

**AI uses:** `get_dataset_info` → summarizes missing data

---

### Task 2: Analyze Specific Column

**Question:**
```
Tell me more about the satisfaction column
```

**AI uses:** `get_column_stats` → detailed column analysis

---

### Task 3: Find Correlations

**Question:**
```
What features are most correlated with purchases?
```

**AI uses:** `get_dataset_info` → reads correlation matrix, explains strongest relationships

---

### Task 4: Data Quality Assessment

**Question:**
```
Is this dataset ready for modeling?
```

**AI analyzes:**
- Missing value percentages
- Data type consistency
- Outliers
- Class balance (if target exists)
- Feature distributions

---

### Task 5: Feature Engineering Ideas

**Question:**
```
What new features should I create?
```

**AI suggests:**
- Interaction terms (e.g., age * income)
- Binned categorical versions (age groups)
- Ratios (purchases per income dollar)
- Domain-specific features

---

## Example Datasets

### 1. Customer Analytics Dataset

**File:** `customer_analytics.csv`

```csv
customer_id,age,income,tenure_months,purchases,region,satisfaction,churned
1,28,65000,24,12,Northeast,4.5,0
2,35,82000,36,18,West,4.8,0
3,42,95000,48,24,South,4.2,0
...
```

**Use Cases:**
- Churn prediction
- Customer segmentation
- Lifetime value modeling

---

### 2. E-commerce Transactions

**File:** `transactions.csv`

```csv
order_id,user_id,product_category,price,quantity,discount,shipping_cost,timestamp
1001,501,Electronics,499.99,1,0.1,15.00,2024-01-15T10:30:00
1002,502,Clothing,79.99,2,0.2,5.00,2024-01-15T11:15:00
...
```

**Use Cases:**
- Sales forecasting
- Product recommendation
- Inventory optimization

---

### 3. Marketing Campaign Results

**File:** `campaigns.csv`

```csv
campaign_id,channel,impressions,clicks,conversions,spend,revenue,date
C001,Email,50000,2500,150,1000,15000,2024-01-01
C002,Social,120000,8400,320,5000,48000,2024-01-01
...
```

**Use Cases:**
- ROI analysis
- Channel optimization
- Budget allocation

---

## Tips for Effective Chat

### Do's ✅

- **Be specific:** "Show histogram of age" > "Plot something"
- **Ask follow-ups:** Build on previous responses
- **Request explanations:** "Why is income correlated with purchases?"
- **Explore systematically:** Data quality → Distributions → Relationships → Modeling

### Don'ts ❌

- **Don't be vague:** "Tell me about the data" (too broad)
- **Don't assume context:** Always mention column names explicitly
- **Don't expect magic:** AI can't create data that doesn't exist

### Pro Tips 💡

1. **Start broad, then narrow:**
   - First: "Summarize the dataset"
   - Then: "Show me income distribution"
   - Finally: "What's the 95th percentile income?"

2. **Leverage AI expertise:**
   - Ask "best practices" questions
   - Request code snippets (future feature)
   - Get modeling recommendations

3. **Combine analysis and visualization:**
   - "Plot age distribution and explain what it means"
   - "Show correlation matrix and highlight strongest relationships"

---

## Troubleshooting

### Issue: EDA Taking Too Long

**Cause:** Large dataset (> 100MB) or slow database connection

**Solution:**
- Check server logs for errors
- Verify database connection
- Refresh page after 2 minutes

---

### Issue: Chat Not Responding

**Cause:** Gemini API rate limit or network error

**Solution:**
- Wait 60 seconds and retry
- Check browser console for errors
- Verify GOOGLE_API_KEY in .env.local

---

### Issue: Plot Not Rendering

**Cause:** Invalid column name or missing data

**Solution:**
- Check exact column spelling
- Ask AI: "What columns are available?"
- Verify column has data (not all null)

---

## Next Steps

Now that you've completed the quickstart:

1. **[Architecture Deep Dive](./architecture.md)** - Understand how it works
2. **[API Reference](./api-reference.md)** - Build custom integrations
3. **[Agent Documentation](../AGENTS.md)** - Learn about AI agents
4. **[Development Guide](./development.md)** - Extend functionality

---

## Quick Reference

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Ctrl + /` | Focus chat input |
| `Enter` | Send message |
| `Shift + Enter` | New line in message |
| `Esc` | Clear input |

### Common Chat Patterns

```
# Exploration
"What's in this dataset?"
"Show me column types"
"Which columns have missing values?"

# Visualization
"Plot [column] distribution"
"Create scatter plot of [x] vs [y]"
"Show bar chart of top 10 [categorical column]"

# Analysis
"What's the correlation between [col1] and [col2]?"
"Is there any outlier in [column]?"
"Summarize [column] statistics"

# Guidance
"How should I handle missing values?"
"What features should I engineer?"
"Recommend a modeling approach"
```

---

**Last Updated:** December 2024 | **Est. Reading Time:** 10 minutes
