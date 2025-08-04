'use server';

import { summarizeStockAnalysis } from '@/ai/flows/summarize-stock-analysis';
import { subDays, format } from 'date-fns';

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

// A map of tickers to their mock data generation functions
const mockDataGenerators: Record<string, (days: number) => StockDataPoint[]> = {
  'AAPL': (days) => generateTrendingData(days, 25, 0.001, 0.02), // Upward trend
  'GOOGL': (days) => generateTrendingData(days, 50, 0.0008, 0.025), // Upward trend
  'MSFT': (days) => generateTrendingData(days, 40, 0.0009, 0.018), // Upward trend
  'INTC': (days) => generateConsolidatingData(days, 45, 10, 0.03), // Consolidating
  'PTON': (days) => generateTrendingData(days, 150, -0.0015, 0.05), // Bear phase
};

/**
 * Generates stock data with a general trend (upward or downward).
 */
function generateTrendingData(days: number, startPrice: number, trendFactor: number, noise: number): StockDataPoint[] {
  const data: StockDataPoint[] = [];
  let price = startPrice;
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(today, i);
    price *= (1 + trendFactor + (Math.random() - 0.5) * noise);
    price = Math.max(price, 0.01); // Ensure price doesn't go below 0.01
    data.push({ date: format(date, 'yyyy-MM-dd'), price: parseFloat(price.toFixed(2)) });
  }
  return data;
}

/**
 * Generates stock data that consolidates within a range.
 */
function generateConsolidatingData(days: number, basePrice: number, range: number, noise: number): StockDataPoint[] {
  const data: StockDataPoint[] = [];
  const today = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(today, i);
    const movement = (Math.random() - 0.5) * range * noise;
    const price = basePrice + movement * 10 + Math.sin(i / (252/2)) * range;
    data.push({ date: format(date, 'yyyy-MM-dd'), price: parseFloat(Math.max(price, 0.01).toFixed(2)) });
  }
  return data;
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

  const generateData = mockDataGenerators[upperCaseTicker];

  if (!generateData) {
    throw new Error(`Ticker "${ticker}" not found. Try AAPL, GOOGL, MSFT, INTC, or PTON.`);
  }

  try {
    const days = 365 * 10;
    const allData = generateData(days);
    
    // Weekly data for 10-year chart
    const historicalData = allData.filter((_, i) => i % 7 === 0);
    const thirtyDayData = allData.slice(-30);

    const analysis10YearPrompt = createAnalysisPrompt(allData, upperCaseTicker, '10 Years');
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
      historicalData: historicalData,
      analysis: aiResult10Year.summary,
      thirtyDayData: thirtyDayData,
      thirtyDayAnalysis: aiResult30Day.summary,
      ticker: upperCaseTicker,
    };
  } catch (error) {
    console.error("Error in getStockDataAndAnalysis:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to analyze stock for ${ticker}. ${error.message}`);
    }
    throw new Error(`An unknown error occurred while analyzing ${ticker}.`);
  }
}
