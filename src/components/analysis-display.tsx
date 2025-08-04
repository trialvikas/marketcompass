import { TrendingUp, TrendingDown, Minus, Lightbulb } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface AnalysisDisplayProps {
  analysis: string;
}

const getTrendIcon = (analysis: string) => {
  const lowerCaseAnalysis = analysis.toLowerCase();
  if (lowerCaseAnalysis.includes('bullish') || lowerCaseAnalysis.includes('upward') || lowerCaseAnalysis.includes('growth') || lowerCaseAnalysis.includes('overbought')) {
    return <TrendingUp className="h-6 w-6 text-green-500" />;
  }
  if (lowerCaseAnalysis.includes('bearish') || lowerCaseAnalysis.includes('downward') || lowerCaseAnalysis.includes('decline') || lowerCaseAnalysis.includes('oversold')) {
    return <TrendingDown className="h-6 w-6 text-red-500" />;
  }
  if (lowerCaseAnalysis.includes('consolidating') || lowerCaseAnalysis.includes('sideways') || lowerCaseAnalysis.includes('stable') || lowerCaseAnalysis.includes('neutral')) {
    return <Minus className="h-6 w-6 text-gray-500" />;
  }
  return <Lightbulb className="h-6 w-6 text-accent" />;
};

export function AnalysisDisplay({ analysis }: AnalysisDisplayProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          {getTrendIcon(analysis)}
          <CardTitle>AI-Powered Technical Analysis</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-base leading-relaxed whitespace-pre-wrap">{analysis}</p>
      </CardContent>
    </Card>
  );
}
