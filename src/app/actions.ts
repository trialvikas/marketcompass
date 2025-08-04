
'use server';

import { summarizeStockAnalysis } from '@/ai/flows/summarize-stock-analysis';
import { subDays, format } from 'date-fns';
import yahooFinance from 'yahoo-finance2';

export interface StockDataPoint {
  date: string;
  price: number;
}

export interface AnalysisResult {
  historicalData: StockDataPoint[];
  analysis: string;
  thirtyDayData: StockDataPoint[];
  thirtyDayAnalysis: string;
  ticker: string;
}

function createAnalysisPrompt(data: StockDataPoint[], ticker: string, period: string): string {
  if (data.length < 2) {
    return `Not enough data to analyze ${ticker}.`;
  }

  const startPrice = data[0].price;
  const endPrice = data[data.length - 1].price;
  const prices = data.map(d => d.price);
  const highPrice = Math.max(...prices);
  const lowPrice = Math.min(...prices);
  const overallChange = ((endPrice - startPrice) / startPrice) * 100;

  return `
    Stock Ticker: ${ticker}
    Analysis Period: ${period}
    Start Price: $${startPrice.toFixed(2)}
    End Price: $${endPrice.toFixed(2)}
    Highest Price: $${highPrice.toFixed(2)}
    Lowest Price: $${lowPrice.toFixed(2)}
    Overall Change: ${overallChange.toFixed(2)}%

    Brief description of price movement:
    Based on the data, the stock started at $${startPrice.toFixed(2)} and ended at $${endPrice.toFixed(2)} over the ${period}.
    It reached a high of $${highPrice.toFixed(2)} and a low of $${lowPrice.toFixed(2)}.
    The overall percentage change was ${overallChange.toFixed(2)}%.
    Please summarize the stock's trend based on this information.
  `;
}

export async function getStockDataAndAnalysis(ticker: string): Promise<AnalysisResult> {
  const upperCaseTicker = ticker.toUpperCase();
  const today = new Date();
  const tenYearsAgo = subDays(today, 365 * 10);
  const thirtyDaysAgo = subDays(today, 30);

  try {
    const [historicalResult, thirtyDayResult] = await Promise.all([
       yahooFinance.historical(upperCaseTicker, {
        period1: format(tenYearsAgo, 'yyyy-MM-dd'),
        period2: format(today, 'yyyy-MM-dd'),
        interval: '1wk',
      }),
       yahooFinance.historical(upperCaseTicker, {
        period1: format(thirtyDaysAgo, 'yyyy-MM-dd'),
        period2: format(today, 'yyyy-MM-dd'),
        interval: '1d',
      })
    ]);

    if (!historicalResult.length || !thirtyDayResult.length) {
      throw new Error(`No data found for ticker "${ticker}". Please check if the ticker is correct and has historical data.`);
    }
    
    const historicalData = historicalResult.map(d => ({
        date: format(d.date, 'yyyy-MM-dd'),
        price: parseFloat(d.close.toFixed(2))
    }));

    const thirtyDayData = thirtyDayResult.map(d => ({
        date: format(d.date, 'yyyy-MM-dd'),
        price: parseFloat(d.close.toFixed(2))
    }));

    const analysis10YearPrompt = createAnalysisPrompt(historicalData, upperCaseTicker, '10 Years');
    const analysis30DayPrompt = createAnalysisPrompt(thirtyDayData, upperCaseTicker, '30 Days');

    const [aiResult10Year, aiResult30Day] = await Promise.all([
      summarizeStockAnalysis({
        ticker: upperCaseTicker,
        analysis: analysis10YearPrompt,
      }),
      summarizeStockAnalysis({
        ticker: upperCaseTicker,
        analysis: analysis30DayPrompt,
      })
    ]);

    return {
      historicalData,
      analysis: aiResult10Year.summary,
      thirtyDayData,
      thirtyDayAnalysis: aiResult30Day.summary,
      ticker: upperCaseTicker,
    };
  } catch (error) {
    console.error("Error in getStockDataAndAnalysis:", error);
    if (error instanceof Error) {
        if (error.message.includes('404')) {
             throw new Error(`Ticker "${ticker}" not found. Please try a valid stock ticker.`);
        }
        throw new Error(`Failed to analyze stock for ${ticker}. ${error.message}`);
    }
    throw new Error(`An unknown error occurred while analyzing ${ticker}.`);
  }
}
