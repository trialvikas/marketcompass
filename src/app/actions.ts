
'use server';

import { summarizeStockAnalysis } from '@/ai/flows/summarize-stock-analysis';
import { subDays, format } from 'date-fns';
import yahooFinance from 'yahoo-finance2';
import * as ti from 'technicalindicators';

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

// Helper to calculate technical indicators
function getTechnicalIndicators(data: StockDataPoint[], period: '10-year' | '30-day') {
    const prices = data.map(d => d.price);

    if (prices.length < 20) { // Not enough data for some indicators
        return { rsi: undefined, bollingerBands: undefined, movingAverages: {} };
    }

    const rsi = ti.rsi({ values: prices, period: 14 });
    const bollingerBands = ti.bollingerbands({ values: prices, period: 20, stdDev: 2 });
    
    const movingAverages: Record<string, number | undefined> = {};
    
    if (period === '10-year') {
        if (prices.length >= 50) movingAverages['50-week'] = ti.sma({ values: prices, period: 50 }).slice(-1)[0];
        if (prices.length >= 200) movingAverages['200-week'] = ti.sma({ values: prices, period: 200 }).slice(-1)[0];
    } else {
        if (prices.length >= 20) movingAverages['20-day'] = ti.sma({ values: prices, period: 20 }).slice(-1)[0];
    }

    return {
        rsi: rsi.slice(-1)[0],
        bollingerBands: bollingerBands.slice(-1)[0],
        movingAverages,
    };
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

    const techIndicators10Year = getTechnicalIndicators(historicalData, '10-year');
    const techIndicators30Day = getTechnicalIndicators(thirtyDayData, '30-day');

    const overallChange10Year = ((historicalData[historicalData.length - 1].price - historicalData[0].price) / historicalData[0].price) * 100;
    const overallChange30Day = ((thirtyDayData[thirtyDayData.length - 1].price - thirtyDayData[0].price) / thirtyDayData[0].price) * 100;


    const [aiResult10Year, aiResult30Day] = await Promise.all([
      summarizeStockAnalysis({
        ticker: upperCaseTicker,
        period: '10 Years',
        endPrice: historicalData[historicalData.length-1].price,
        overallChange: parseFloat(overallChange10Year.toFixed(2)),
        rsi: techIndicators10Year.rsi,
        bollingerBands: techIndicators10Year.bollingerBands,
        movingAverages: techIndicators10Year.movingAverages,
      }),
      summarizeStockAnalysis({
        ticker: upperCaseTicker,
        period: '30 Days',
        endPrice: thirtyDayData[thirtyDayData.length-1].price,
        overallChange: parseFloat(overallChange30Day.toFixed(2)),
        rsi: techIndicators30Day.rsi,
        bollingerBands: techIndicators30Day.bollingerBands,
        movingAverages: techIndicators30Day.movingAverages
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
