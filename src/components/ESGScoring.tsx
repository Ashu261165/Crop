import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import {
  Leaf,
  Users,
  Shield,
  TrendingUp,
  Award,
  AlertCircle,
  CheckCircle,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { apiRequest } from '../utils/api';

interface ESGScore {
  userId: string;
  overall: number;
  environmental: number;
  social: number;
  governance: number;
  details: {
    environmental: Array<{ metric: string; score: number; max: number }>;
    social: Array<{ metric: string; score: number; max: number }>;
    governance: Array<{ metric: string; score: number; max: number }>;
  };
  lastUpdated: string;
}

export function ESGScoring() {
  const [esgScore, setEsgScore] = useState<ESGScore | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadESGScore();
  }, []);

  const loadESGScore = async () => {
    try {
      setIsLoading(true);
      const response = await apiRequest('/farmer/esg-score', {});
      setEsgScore(response.esgScore);
    } catch (error: any) {
      console.error('Error loading ESG score:', error);
      toast.error('Failed to load ESG score');
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-blue-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-600';
    if (score >= 60) return 'bg-blue-600';
    if (score >= 40) return 'bg-yellow-600';
    return 'bg-red-600';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Improvement';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  if (!esgScore) {
    return (
      <div className="text-center py-12 text-gray-500">
        <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
        <p>No ESG score data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Overall ESG Score */}
      <Card className="border-2 border-green-200">
        <CardHeader>
          <CardTitle>Overall ESG Score</CardTitle>
          <CardDescription>
            Your Environmental, Social, and Governance performance rating
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <div className="relative inline-block">
              <div className="w-40 h-40 rounded-full border-8 border-gray-200 flex items-center justify-center">
                <div className={`text-5xl ${getScoreColor(esgScore.overall)}`}>
                  {esgScore.overall}
                </div>
              </div>
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: `conic-gradient(${
                    esgScore.overall >= 80 ? '#16a34a' : esgScore.overall >= 60 ? '#3b82f6' : esgScore.overall >= 40 ? '#eab308' : '#dc2626'
                  } ${esgScore.overall * 3.6}deg, transparent ${esgScore.overall * 3.6}deg)`,
                  WebkitMask: 'radial-gradient(transparent 65%, black 65%)',
                  mask: 'radial-gradient(transparent 65%, black 65%)',
                }}
              ></div>
            </div>
            <div className="mt-4">
              <Badge className={`${getScoreBgColor(esgScore.overall)} text-lg px-4 py-2`}>
                {getScoreLabel(esgScore.overall)}
              </Badge>
            </div>
            <p className="text-sm text-gray-600 mt-2">
              Last updated: {new Date(esgScore.lastUpdated).toLocaleDateString()}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* ESG Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Environmental */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Environmental</CardTitle>
              <Leaf className="w-6 h-6 text-green-600" />
            </div>
            <CardDescription>Ecological impact and sustainability</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center">
                <div className={`text-4xl ${getScoreColor(esgScore.environmental)}`}>
                  {esgScore.environmental}
                </div>
                <Badge className={`mt-2 ${getScoreBgColor(esgScore.environmental)}`}>
                  {getScoreLabel(esgScore.environmental)}
                </Badge>
              </div>

              <div className="space-y-3">
                {esgScore.details.environmental.map((metric, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-1 text-sm">
                      <span className="text-gray-600">{metric.metric}</span>
                      <span className="text-gray-900">
                        {metric.score}/{metric.max}
                      </span>
                    </div>
                    <Progress value={(metric.score / metric.max) * 100} className="h-2" />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Social */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Social</CardTitle>
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <CardDescription>Community and labor practices</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center">
                <div className={`text-4xl ${getScoreColor(esgScore.social)}`}>
                  {esgScore.social}
                </div>
                <Badge className={`mt-2 ${getScoreBgColor(esgScore.social)}`}>
                  {getScoreLabel(esgScore.social)}
                </Badge>
              </div>

              <div className="space-y-3">
                {esgScore.details.social.map((metric, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-1 text-sm">
                      <span className="text-gray-600">{metric.metric}</span>
                      <span className="text-gray-900">
                        {metric.score}/{metric.max}
                      </span>
                    </div>
                    <Progress value={(metric.score / metric.max) * 100} className="h-2" />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Governance */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Governance</CardTitle>
              <Shield className="w-6 h-6 text-purple-600" />
            </div>
            <CardDescription>Compliance and transparency</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="text-center">
                <div className={`text-4xl ${getScoreColor(esgScore.governance)}`}>
                  {esgScore.governance}
                </div>
                <Badge className={`mt-2 ${getScoreBgColor(esgScore.governance)}`}>
                  {getScoreLabel(esgScore.governance)}
                </Badge>
              </div>

              <div className="space-y-3">
                {esgScore.details.governance.map((metric, index) => (
                  <div key={index}>
                    <div className="flex items-center justify-between mb-1 text-sm">
                      <span className="text-gray-600">{metric.metric}</span>
                      <span className="text-gray-900">
                        {metric.score}/{metric.max}
                      </span>
                    </div>
                    <Progress value={(metric.score / metric.max) * 100} className="h-2" />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>Improvement Recommendations</CardTitle>
          <CardDescription>
            Actionable steps to improve your ESG performance
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {esgScore.environmental < 70 && (
              <div className="flex items-start gap-3 p-4 border-l-4 border-green-600 bg-green-50 rounded">
                <Leaf className="w-5 h-5 text-green-600 mt-1" />
                <div>
                  <p className="text-gray-900">Improve Environmental Score</p>
                  <p className="text-sm text-gray-600">
                    Consider obtaining organic certifications and adopting more sustainable
                    farming practices.
                  </p>
                </div>
              </div>
            )}

            {esgScore.social < 70 && (
              <div className="flex items-start gap-3 p-4 border-l-4 border-blue-600 bg-blue-50 rounded">
                <Users className="w-5 h-5 text-blue-600 mt-1" />
                <div>
                  <p className="text-gray-900">Enhance Social Impact</p>
                  <p className="text-sm text-gray-600">
                    Complete more training programs and engage with your local farming community.
                  </p>
                </div>
              </div>
            )}

            {esgScore.governance < 70 && (
              <div className="flex items-start gap-3 p-4 border-l-4 border-purple-600 bg-purple-50 rounded">
                <Shield className="w-5 h-5 text-purple-600 mt-1" />
                <div>
                  <p className="text-gray-900">Strengthen Governance</p>
                  <p className="text-sm text-gray-600">
                    Maintain better documentation and ensure all compliance requirements are met.
                  </p>
                </div>
              </div>
            )}

            {esgScore.overall >= 80 && (
              <div className="flex items-start gap-3 p-4 border-l-4 border-green-600 bg-green-50 rounded">
                <Award className="w-5 h-5 text-green-600 mt-1" />
                <div>
                  <p className="text-gray-900">Excellent Performance!</p>
                  <p className="text-sm text-gray-600">
                    Your ESG score is outstanding. Keep up the excellent work and continue to be a
                    leader in sustainable farming.
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* ESG Benefits */}
      <Card>
        <CardHeader>
          <CardTitle>Why ESG Matters</CardTitle>
          <CardDescription>Benefits of strong ESG performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600 mt-1" />
              <div>
                <p className="text-gray-900 mb-1">Better Pricing</p>
                <p className="text-sm text-gray-600">
                  Buyers often pay premium prices for ESG-compliant products
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <Award className="w-5 h-5 text-blue-600 mt-1" />
              <div>
                <p className="text-gray-900 mb-1">Market Access</p>
                <p className="text-sm text-gray-600">
                  Qualify for international markets and certifications
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <Shield className="w-5 h-5 text-purple-600 mt-1" />
              <div>
                <p className="text-gray-900 mb-1">Risk Management</p>
                <p className="text-sm text-gray-600">
                  Better compliance reduces regulatory and business risks
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg">
              <CheckCircle className="w-5 h-5 text-green-600 mt-1" />
              <div>
                <p className="text-gray-900 mb-1">Brand Reputation</p>
                <p className="text-sm text-gray-600">
                  Build trust with buyers and strengthen your market position
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
