# Quick Setup Guide

## Step 1: Get Your API Keys

### Neon Database
1. Go to https://neon.tech
2. Sign up / Log in
3. Create a new project
4. Copy the connection string (looks like: `postgresql://user:pass@host/db?sslmode=require`)

### Google AI Studio
1. Go to https://aistudio.google.com/app/apikey
2. Click "Create API Key"
3. Copy the API key

## Step 2: Configure Environment

Edit `.env.local` file:

```env
DATABASE_URL=postgresql://your_neon_connection_string_here
GOOGLE_API_KEY=your_google_api_key_here
```

## Step 3: Setup Database

Run these commands:

```bash
npx drizzle-kit generate
npx drizzle-kit push
```

This creates all necessary tables in your Neon database.

## Step 4: Start the App

```bash
npm run dev
```

Open http://localhost:3000

## Step 5: Test It

1. Upload a CSV file (you can use any dataset from Kaggle or create a simple one)
2. Wait for EDA to complete (~30-60 seconds)
3. Explore the results
4. Chat with the AI data scientist

## Example CSV for Testing

Create a file called `test_data.csv`:

```csv
name,age,salary,department,experience
Alice,28,75000,Engineering,3
Bob,35,95000,Engineering,8
Charlie,42,110000,Management,15
Diana,31,82000,Marketing,5
Eve,29,78000,Engineering,4
Frank,38,105000,Management,12
Grace,26,68000,Marketing,2
Henry,45,125000,Management,18
Iris,33,88000,Engineering,7
Jack,27,72000,Marketing,3
```

Upload this and ask:
- "What's the average salary by department?"
- "Show me a scatter plot of age vs salary"
- "What's the correlation between experience and salary?"

## Troubleshooting

### "Database connection failed"
- Check your DATABASE_URL is correct
- Make sure you ran `npx drizzle-kit push`

### "Google AI API error"
- Verify your GOOGLE_API_KEY is valid
- Check you have API quota remaining

### "Module not found" errors
- Run `npm install --legacy-peer-deps` again

### CSV upload fails
- Ensure your CSV has headers
- Check file size is under 50MB
- Make sure it's a valid CSV format

## Next Steps

- Try different datasets
- Ask the AI for modeling recommendations
- Request custom visualizations
- Explore the code to understand the architecture

## Need Help?

Check the main README.md for detailed documentation.
