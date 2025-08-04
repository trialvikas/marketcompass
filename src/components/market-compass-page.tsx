'use client';

import { useState } from 'react';
import { WalletCards, Lightbulb } from 'lucide-react';

import type { StockDataPoint, AnalysisResult } from '@/app/actions';
import { getStockDataAndAnalysis } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

import { StockSearch } from '@/components/stock-search';
import { StockChart } from '@/components/stock-chart';
import { AnalysisDisplay } from '@/components/analysis-display';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function MarketCompassPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const { toast } = useToast();

  const handleSearch = async (ticker: string) => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const analysisResult = await getStockDataAndAnalysis(ticker);
      setResult(analysisResult);
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(errorMessage);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <WalletCards className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight">Market Compass</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          <section className="mb-8">
            <h2 className="text-xl md:text-2xl font-semibold mb-2 text-center">
              AI-Powered Stock Trend Analysis
            </h2>
            <p className="text-muted-foreground text-center mb-6">
              Enter a stock ticker to get an AI-powered analysis of its 10-year and 30-day trend.
            </p>
            <StockSearch onSearch={handleSearch} isLoading={isLoading} />
             <Alert className="mt-4 bg-secondary/50">
              <Lightbulb className="h-4 w-4 text-accent-foreground" />
              <AlertTitle className="font-semibold">Live Data Notice</AlertTitle>
              <AlertDescription>
                This tool uses live financial data from Yahoo Finance. Enter any valid stock ticker (e.g., <span className="font-mono text-primary">AAPL</span>, <span className="font-mono text-primary">GOOGL</span>, <span className="font-mono text-primary">TSLA</span>).
              </AlertDescription>
            </Alert>
          </section>

          <section>
            {isLoading && (
              <div className="space-y-6">
                <Skeleton className="h-[300px] w-full rounded-lg" />
                <Card>
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-1/4 mb-4" />
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-3/4" />
                  </CardContent>
                </Card>
              </div>
            )}
            
            {error && !isLoading && (
              <Alert variant="destructive">
                <AlertTitle>Analysis Failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {!isLoading && !error && result && (
              <Tabs defaultValue="10-year" className="w-full animate-in fade-in-50 duration-500">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="10-year">10 Year Trend</TabsTrigger>
                  <TabsTrigger value="30-day">30 Day Trend</TabsTrigger>
                </TabsList>
                <TabsContent value="10-year" className="mt-4">
                  <div className="space-y-6">
                    <StockChart data={result.historicalData} ticker={result.ticker} period="10 Year" />
                    <AnalysisDisplay analysis={result.analysis} />
                  </div>
                </TabsContent>
                <TabsContent value="30-day" className="mt-4">
                   <div className="space-y-6">
                    <StockChart data={result.thirtyDayData} ticker={result.ticker} period="30 Day" />
                    <AnalysisDisplay analysis={result.thirtyDayAnalysis} />
                  </div>
                </TabsContent>
              </Tabs>
            )}

            {!isLoading && !error && !result && (
              <Card className="text-center py-16 px-6 bg-secondary/30 border-dashed">
                <CardContent>
                  <WalletCards className="mx-auto h-12 w-12 text-muted-foreground" />
                  <h3 className="mt-4 text-lg font-medium">Ready for Insights?</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Your stock analysis will appear here once you search for a ticker.
                  </p>
                </CardContent>
              </Card>
            )}
          </section>
        </div>
      </main>
      
      <footer className="w-full mt-auto bg-secondary/50">
          <div className="container mx-auto py-4 px-4 sm:px-6 lg:px-8 text-center text-muted-foreground text-sm">
              <p>Market Compass &copy; {new Date().getFullYear()}. All Rights Reserved.</p>
              <p className="text-xs mt-1">Stock data provided by Yahoo Finance.</p>
          </div>
      </footer>
    </div>
  );
}
