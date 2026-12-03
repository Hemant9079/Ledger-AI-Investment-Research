/**
 * models/Analysis.ts
 * Stores every completed investment analysis.
 * Used by: History page, re-analysis deduplication.
 */

import mongoose, { Schema, Document, Model } from "mongoose";

export interface IAnalysis extends Document {
  companyName: string;
  userId: string | null;          // null = guest / anonymous
  decision: "INVEST" | "PASS";
  confidenceScore: number;
  researchSummary: string;
  financialSummary: string;
  riskSummary: string;
  overallRiskLevel: "Low" | "Medium" | "High";
  verdictSummary: string;
  tickerSymbol: string | null;
  currentPrice: number | null;
  marketCap: number | null;
  sector: string | null;
  reasons: string[];
  opportunities: string[];
  risks: string[];
  fullState: Record<string, unknown>;   // entire AgentState JSON for future use
  createdAt: Date;
}

const AnalysisSchema = new Schema<IAnalysis>(
  {
    companyName:      { type: String, required: true, index: true },
    userId:           { type: String, default: null, index: true },
    decision:         { type: String, enum: ["INVEST", "PASS"], required: true },
    confidenceScore:  { type: Number, required: true },
    researchSummary:  { type: String, default: "" },
    financialSummary: { type: String, default: "" },
    riskSummary:      { type: String, default: "" },
    overallRiskLevel: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
    verdictSummary:   { type: String, default: "" },
    tickerSymbol:     { type: String, default: null },
    currentPrice:     { type: Number, default: null },
    marketCap:        { type: Number, default: null },
    sector:           { type: String, default: null },
    reasons:          { type: [String], default: [] },
    opportunities:    { type: [String], default: [] },
    risks:            { type: [String], default: [] },
    fullState:        { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }   // adds createdAt + updatedAt automatically
);

// Prevent model re-compilation on HMR (Next.js hot reload)
const Analysis: Model<IAnalysis> =
  mongoose.models.Analysis ??
  mongoose.model<IAnalysis>("Analysis", AnalysisSchema);

export default Analysis;
