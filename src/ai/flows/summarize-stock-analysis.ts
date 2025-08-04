'use server';

/**
 * @fileOverview A stock trend analysis summarization AI agent.
 *
 * - summarizeStockAnalysis - A function that handles the stock trend analysis summarization process.
 * - SummarizeStockAnalysisInput - The input type for the summarizeStockAnalysis function.
 * - SummarizeStockAnalysisOutput - The return type for the summarizeStockAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeStockAnalysisInputSchema = z.object({
  ticker: z.string().describe('The ticker symbol of the stock to analyze.'),
  period: z.string().describe('The analysis period (e.g., "10 Years", "30 Days").'),
  endPrice: z.number().describe('The closing price at the end of the period.'),
  overallChange: z.number().describe('The overall percentage change over the period.'),
  rsi: z.number().optional().describe('The latest Relative Strength Index (RSI) value.'),
  bollingerBands: z.object({
    upper: z.number(),
    middle: z.number(),
    lower: z.number(),
  }).optional().describe('The latest Bollinger Bands values (upper, middle, lower).'),
  movingAverages: z.any().optional().describe('A dictionary of moving averages (e.g., { "50-day": 150.23, "200-day": 145.67 }).'),
});
export type SummarizeStockAnalysisInput = z.infer<typeof SummarizeStockAnalysisInputSchema>;

const SummarizeStockAnalysisOutputSchema = z.object({
  summary: z.string().describe('The comprehensive summary of the stock trend analysis, including technical indicators.'),
});
export type SummarizeStockAnalysisOutput = z.infer<typeof SummarizeStockAnalysisOutputSchema>;

export async function summarizeStockAnalysis(input: SummarizeStockAnalysisInput): Promise<SummarizeStockAnalysisOutput> {
  return summarizeStockAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeStockAnalysisPrompt',
  input: {schema: SummarizeStockAnalysisInputSchema},
  output: {schema: SummarizeStockAnalysisOutputSchema},
  prompt: `You are an expert financial analyst specializing in summarizing stock trend analysis using key technical indicators.

Your task is to provide a comprehensive summary based on the data provided.

Analyze the following information for the stock: **{{{ticker}}}** over the past **{{{period}}}**.

**Core Metrics:**
*   **Ending Price:** \${{{endPrice}}}
*   **Overall Change:** {{{overallChange}}}%

**Technical Indicators:**
*   **RSI (Relative Strength Index):** {{{rsi}}}
    *   *Interpretation Guide:* Over 70 may indicate overbought conditions; under 30 may indicate oversold conditions.
*   **Bollinger Bands:**
    *   Upper: \${{{bollingerBands.upper}}}
    *   Middle (SMA): \${{{bollingerBands.middle}}}
    *   Lower: \${{{bollingerBands.lower}}}
    *   *Interpretation Guide:* Prices are high when they touch the upper band and low when they touch the lower band. The width of the bands indicates volatility.
*   **Moving Averages:**
    {{#each movingAverages}}
    *   **{{@key}}:** \${{{this}}}
    {{/each}}
    *   *Interpretation Guide:* Note any significant crossovers (e.g., 50-day crossing above 200-day is a "golden cross" and bullish).

**Summary Request:**
Based on all the data above, provide a concise, expert analysis. Interpret the RSI, Bollinger Bands, and moving averages to describe the stock's current momentum, volatility, and trend strength. Conclude with a neutral, factual summary of the trend.
  `,
});

const summarizeStockAnalysisFlow = ai.defineFlow(
  {
    name: 'summarizeStockAnalysisFlow',
    inputSchema: SummarizeStockAnalysisInputSchema,
    outputSchema: SummarizeStockAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
