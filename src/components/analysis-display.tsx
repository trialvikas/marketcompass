import { TrendingUp, TrendingDown, Minus, Lightbulb } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface AnalysisDisplayProps {
  analysis: string;
}

const getTrendIcon = (analysis: string) => {
  const lowerCaseAnalysis = analysis.toLowerCase();
  if (lowerCaseAnalysis.includes('upward') || lowerCaseAnalysis.includes('bullish') || lowerCaseAnalysis.includes('growth')) {
    return <TrendingUp className="h-6 w-6 text-green-500" />;
  }
  if (lowerCaseAnalysis.includes('bear') || lowerCaseAnalysis.includes('downward') || lowerCaseAnalysis.includes('decline')) {
    return <TrendingDown className="h-6 w-6 text-red-500" />;
  }
  if (lowerCaseAnalysis.includes('consolidating') || lowerCaseAnalysis.includes('sideways') || lowerCaseAnalysis.includes('stable')) {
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
          <CardTitle>AI Trend Analysis</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-base leading-relaxed">{analysis}</p>
      </CardContent>
    </Card>
  );
}
