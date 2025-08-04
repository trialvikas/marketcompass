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
  analysis: z.string().describe('The stock analysis to summarize.'),
});
export type SummarizeStockAnalysisInput = z.infer<typeof SummarizeStockAnalysisInputSchema>;

const SummarizeStockAnalysisOutputSchema = z.object({
  summary: z.string().describe('The summary of the stock trend analysis.'),
});
export type SummarizeStockAnalysisOutput = z.infer<typeof SummarizeStockAnalysisOutputSchema>;

export async function summarizeStockAnalysis(input: SummarizeStockAnalysisInput): Promise<SummarizeStockAnalysisOutput> {
  return summarizeStockAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeStockAnalysisPrompt',
  input: {schema: SummarizeStockAnalysisInputSchema},
  output: {schema: SummarizeStockAnalysisOutputSchema},
  prompt: `You are an expert financial analyst specializing in summarizing stock trend analysis.

  Given the stock analysis, provide a concise summary of the trend.

  Stock Ticker: {{{ticker}}}
  Analysis: {{{analysis}}}
  Summary:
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
