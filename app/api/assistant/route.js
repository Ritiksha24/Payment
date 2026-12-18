import { NextResponse } from "next/server";

function localAnswer(question, summary) {
  const q = question.toLowerCase();
  const tx = summary?.transactions || [];
  const expenses = tx.filter((t) => t.type === "expense");
  const byCategory = expenses.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + Number(t.amount || 0);
    return acc;
  }, {});
  const top = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0];
  const balance = Number(summary?.balance ?? (Number(summary?.income || 0) - Number(summary?.expenses || 0)));

  if (q.includes("most") || q.includes("category") || q.includes("spend")) {
    return top
      ? `Your highest recorded spending category is ${top[0]} at ₹${top[1].toLocaleString("en-IN")}. Your total recorded expenses are ₹${Number(summary?.expenses || 0).toLocaleString("en-IN")}. Check whether the spending is essential, then choose one realistic area to reduce.`
      : "You haven't recorded any expenses yet. Add a few transactions and I'll help you spot spending patterns.";
  }
  if (q.includes("save") || q.includes("saving")) {
    return `Your current recorded balance is ₹${balance.toLocaleString("en-IN")}. A practical starting point is to set a small weekly savings target, review it every week, and treat savings as a planned category rather than whatever is left over.`;
  }
  if (q.includes("budget")) {
    const budgetLines = (summary?.budgets || []).map((b) => {
      const spent = byCategory[b.category] || 0;
      return `${b.category}: ₹${spent.toLocaleString("en-IN")} of ₹${Number(b.limit).toLocaleString("en-IN")}`;
    });
    return budgetLines.length ? `Here's your current budget picture:\n${budgetLines.join("\n")}\n\nIf a category is consistently over its limit, adjust the limit or plan a smaller weekly allowance.` : "You haven't created any budgets yet. Start with one category where you want more control, such as food or transport.";
  }
  if (q.includes("summary") || q.includes("overview")) {
    return `Based on your recorded entries: income ₹${Number(summary?.income || 0).toLocaleString("en-IN")}, expenses ₹${Number(summary?.expenses || 0).toLocaleString("en-IN")}, and balance ₹${balance.toLocaleString("en-IN")}. ${top ? `Your largest expense category is ${top[0]}.` : "Add expenses to see category patterns."}`;
  }
  return `I can help you review your spending and savings. Your recorded income is ₹${Number(summary?.income || 0).toLocaleString("en-IN")} and expenses are ₹${Number(summary?.expenses || 0).toLocaleString("en-IN")}. Try asking: "Where do I spend the most?", "How can I save?", or "Review my budgets."`;
}

export async function POST(request) {
  try {
    const { question, summary } = await request.json();
    if (!question?.trim()) return NextResponse.json({ error: "Please enter a question." }, { status: 400 });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ answer: localAnswer(question, summary), mode: "local-fallback" });

    const prompt = `You are PennyWise, a friendly budgeting and spending-analysis assistant. Give practical, non-judgmental, concise suggestions. Do not recommend specific investments, loans, or financial products. Do not claim to access bank accounts. Say this is educational information, not professional financial advice.\n\nUser's recorded finance data (INR):\n${JSON.stringify(summary)}\n\nUser question: ${question}`;
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
    const data = await response.json();
    if (!response.ok) return NextResponse.json({ answer: localAnswer(question, summary), warning: data?.error?.message || "Gemini unavailable; local assistant used." });
    const answer = data?.candidates?.[0]?.content?.parts?.map((part) => part.text || "").join("\n").trim();
    return NextResponse.json({ answer: answer || localAnswer(question, summary), mode: "gemini" });
  } catch (error) {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
