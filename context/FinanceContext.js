"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

const FinanceContext = createContext(null);

const initialTransactions = [
  { id: "t1", title: "Monthly stipend", category: "Income", type: "income", amount: 12000, date: "2026-12-01", note: "Monthly income" },
  { id: "t2", title: "PG rent", category: "Housing", type: "expense", amount: 4500, date: "2026-12-03", note: "December rent" },
  { id: "t3", title: "Groceries", category: "Food", type: "expense", amount: 1250, date: "2026-12-05", note: "Weekly groceries" },
  { id: "t4", title: "Bus pass", category: "Transport", type: "expense", amount: 650, date: "2026-12-07", note: "Travel" },
  { id: "t5", title: "Coffee with friends", category: "Food", type: "expense", amount: 280, date: "2026-12-09", note: "Cafe" },
  { id: "t6", title: "Course materials", category: "Education", type: "expense", amount: 900, date: "2026-12-11", note: "Study materials" },
];

const initialBudgets = [
  { id: "b1", category: "Food", limit: 2500 },
  { id: "b2", category: "Transport", limit: 1200 },
  { id: "b3", category: "Shopping", limit: 1500 },
  { id: "b4", category: "Entertainment", limit: 800 },
];

const initialGoals = [
  { id: "g1", name: "Emergency fund", target: 15000, saved: 6200, deadline: "2027-03-01" },
  { id: "g2", name: "New laptop", target: 55000, saved: 12000, deadline: "2027-08-01" },
];

export function FinanceProvider({ children }) {
  const [transactions, setTransactions] = useState(initialTransactions);
  const [budgets, setBudgets] = useState(initialBudgets);
  const [goals, setGoals] = useState(initialGoals);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pennywise-data");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.transactions) setTransactions(parsed.transactions);
        if (parsed.budgets) setBudgets(parsed.budgets);
        if (parsed.goals) setGoals(parsed.goals);
      }
    } catch (error) {
      console.error("Could not load saved PennyWise data", error);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      localStorage.setItem("pennywise-data", JSON.stringify({ transactions, budgets, goals }));
    }
  }, [transactions, budgets, goals, ready]);

  const addTransaction = (transaction) => setTransactions((old) => [{ ...transaction, id: crypto.randomUUID() }, ...old]);
  const updateTransaction = (id, updates) => setTransactions((old) => old.map((item) => item.id === id ? { ...item, ...updates } : item));
  const deleteTransaction = (id) => setTransactions((old) => old.filter((item) => item.id !== id));
  const addBudget = (budget) => setBudgets((old) => [...old, { ...budget, id: crypto.randomUUID() }]);
  const deleteBudget = (id) => setBudgets((old) => old.filter((item) => item.id !== id));
  const addGoal = (goal) => setGoals((old) => [...old, { ...goal, id: crypto.randomUUID() }]);
  const updateGoal = (id, updates) => setGoals((old) => old.map((item) => item.id === id ? { ...item, ...updates } : item));
  const deleteGoal = (id) => setGoals((old) => old.filter((item) => item.id !== id));

  const value = useMemo(() => ({
    transactions, budgets, goals, addTransaction, updateTransaction, deleteTransaction,
    addBudget, deleteBudget, addGoal, updateGoal, deleteGoal
  }), [transactions, budgets, goals]);

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) throw new Error("useFinance must be used inside FinanceProvider");
  return context;
}
