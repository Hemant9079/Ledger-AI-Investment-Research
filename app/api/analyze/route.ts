
import { NextRequest, NextResponse } from "next/server";
import { buildInvestmentResearchGraph } from "@/agents/graph";
import { createInitialState, type AgentState } from "@/agents/state";
import { connectDB } from "@/lib/mongodb";
import { getSessionFromCookies } from "@/lib/session";
import Analysis from "@/models/Analysis";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const companyName: string | undefined = body?.companyName?.trim();
    const session = getSessionFromCookies();
    const userId: string = session?.userId ?? body?.userId ?? "guest";

    if (!companyName) {
      return NextResponse.json(
        { error: "companyName is required in the request body." },
        { status: 400 }
      );
    }

    const graph = buildInvestmentResearchGraph();
    const initialState = createInitialState(companyName);

    const finalState = (await graph.invoke(
      initialState as unknown as Record<string, unknown>
    )) as unknown as AgentState;

    // ── Persist to MongoDB (non-blocking — don't fail the response if DB is down) ──
    try {
      await connectDB();
      await Analysis.create({
        companyName,
        userId,
        decision:         finalState.decision?.decision         ?? "PASS",
        confidenceScore:  finalState.decision?.confidenceScore  ?? 50,
        researchSummary:  finalState.research?.researchSummary  ?? "",
        financialSummary: finalState.financial?.financialSummary ?? "",
        riskSummary:      finalState.risk?.riskSummary          ?? "",
        overallRiskLevel: finalState.risk?.overallRiskLevel     ?? "Medium",
        verdictSummary:   finalState.decision?.verdictSummary   ?? "",
        tickerSymbol:     finalState.financial?.tickerSymbol    ?? null,
        currentPrice:     finalState.financial?.currentPrice    ?? null,
        marketCap:        finalState.financial?.marketCap       ?? null,
        sector:           finalState.financial?.sector          ?? null,
        reasons:          finalState.decision?.reasons          ?? [],
        opportunities:    finalState.decision?.opportunities    ?? [],
        risks:            finalState.decision?.risks            ?? [],
        fullState:        finalState as unknown as Record<string, unknown>,
      });
    } catch (dbErr) {
      // Log but don't fail — analysis is still returned to the user
      console.error("MongoDB save failed (non-fatal):", dbErr);
    }

    return NextResponse.json(finalState, { status: 200 });
  } catch (err: any) {
    console.error("POST /api/analyze failed:", err);
    return NextResponse.json(
      {
        error:
          err?.message ??
          "Something went wrong while analyzing this company. Please try again.",
      },
      { status: 500 }
    );
  }
}
