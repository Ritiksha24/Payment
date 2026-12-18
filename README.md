# PennyWise — AI-powered personal finance manager

A responsive student-friendly finance dashboard built with Next.js, React, Tailwind CSS, Context API and Recharts.

## Features
- Dashboard with income, expenses, balance and savings summary
- Add, edit and delete transactions
- Search and filter transaction history
- Create and track monthly category budgets
- Create and track savings goals
- Spending analytics with charts
- AI financial assistant (Gemini API if configured; helpful local fallback if not)
- Persistent demo data using browser localStorage
- Responsive sidebar navigation

## Run locally

1. Install Node.js (LTS recommended).
2. Extract this folder.
3. Open the `pennywise` folder in VS Code.
4. Open Terminal in VS Code and run:

   ```bash
   npm install
   npm.cmd run dev
   ```

5. Open http://localhost:3000

On Windows PowerShell, use `npm.cmd` if PowerShell blocks `npm.ps1`.

## Enable Gemini AI (optional)
1. Copy `.env.example` to `.env.local`.
2. Add your Gemini API key:

   ```env
   GEMINI_API_KEY=your_key_here
   ```

3. Stop and restart the development server.

The key is used only by the server route at `/api/assistant`. Never put it in a `NEXT_PUBLIC_` variable or commit `.env.local`.

If no API key is configured, the assistant uses a local rule-based response so the app still works for a demo.

## Data storage
This starter stores demo transactions, budgets and goals in the current browser using localStorage. It does not connect to a real bank or collect bank credentials. Data is local to that browser and device.

## Supabase upgrade
The `.env.example` includes optional Supabase variables for a future authenticated database integration. This starter deliberately works without Supabase credentials so it can be run immediately. For a production multi-user deployment, add Supabase Auth and database tables with row-level security before storing personal financial data.

## Suggested demo flow
1. Add an income transaction.
2. Add a few expenses in different categories.
3. Set a category budget.
4. Add a savings goal.
5. Open Analytics and AI Assistant.
6. Refresh the browser to show that demo data persists.
