import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import {
  TrendingUp,
  TrendingDown,
  Package,
  DollarSign,
  Award,
  Calendar,
  BarChart3,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { apiRequest } from '../utils/api';

interface AnalyticsData {
  production: {
    totalBatches: number;
    totalWeight: number;
    totalValue: number;
    avgPricePerKg: number;
  };
  quality: {
    gradeA: number;
    gradeB: number;
    gradeC: number;
    avgGrade: string;
  };
  requests: {
    total: number;
    approved: number;
    pending: number;
    rejected: number;
  };
  timeline: Array<{
    date: string;
    weight: number;
    value: number;
    grade: string;
  }>;
}

export function PerformanceAnalytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setIsLoading(true);
      const response = await apiRequest('/farmer/analytics', {});
      setAnalytics(response.analytics);
    } catch (error: any) {
      console.error('Error loading analytics:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-green-600" />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-12 text-gray-500">
        <BarChart3 className="w-16 h-16 mx-auto mb-4 text-gray-300" />
        <p>No analytics data available</p>
      </div>
    );
  }

  const approvalRate =
    analytics.requests.total > 0
      ? ((analytics.requests.approved / analytics.requests.total) * 100).toFixed(1)
      : '0';

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Total Production</p>
              <Package className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-2xl text-gray-900">{analytics.production.totalWeight.toLocaleString()} kg</p>
            <p className="text-sm text-gray-600 mt-1">
              {analytics.production.totalBatches} batches
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Total Value</p>
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-2xl text-gray-900">${analytics.production.totalValue.toLocaleString()}</p>
            <p className="text-sm text-gray-600 mt-1">
              Avg: ${analytics.production.avgPricePerKg.toFixed(2)}/kg
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Avg. Quality</p>
              <Award className="w-5 h-5 text-yellow-600" />
            </div>
            <p className="text-2xl text-gray-900">Grade {analytics.quality.avgGrade}</p>
            <div className="flex gap-2 mt-1">
              <Badge className="bg-green-600 text-xs">A: {analytics.quality.gradeA}</Badge>
              <Badge className="bg-blue-600 text-xs">B: {analytics.quality.gradeB}</Badge>
              <Badge className="bg-orange-600 text-xs">C: {analytics.quality.gradeC}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Approval Rate</p>
              <TrendingUp className="w-5 h-5 text-purple-600" />
            </div>
            <p className="text-2xl text-gray-900">{approvalRate}%</p>
            <p className="text-sm text-gray-600 mt-1">
              {analytics.requests.approved}/{analytics.requests.total} approved
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Production Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Quality Distribution</CardTitle>
            <CardDescription>Breakdown of tobacco grades produced</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Grade A (Premium)</span>
                  <span className="text-sm text-gray-900">
                    {analytics.quality.gradeA} batches
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-green-600 h-3 rounded-full"
                    style={{
                      width: `${
                        (analytics.quality.gradeA /
                          (analytics.quality.gradeA +
                            analytics.quality.gradeB +
                            analytics.quality.gradeC || 1)) *
                        100
                      }%`,
                    }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Grade B (Standard)</span>
                  <span className="text-sm text-gray-900">
                    {analytics.quality.gradeB} batches
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-blue-600 h-3 rounded-full"
                    style={{
                      width: `${
                        (analytics.quality.gradeB /
                          (analytics.quality.gradeA +
                            analytics.quality.gradeB +
                            analytics.quality.gradeC || 1)) *
                        100
                      }%`,
                    }}
                  ></div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Grade C (Economy)</span>
                  <span className="text-sm text-gray-900">
                    {analytics.quality.gradeC} batches
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-orange-600 h-3 rounded-full"
                    style={{
                      width: `${
                        (analytics.quality.gradeC /
                          (analytics.quality.gradeA +
                            analytics.quality.gradeB +
                            analytics.quality.gradeC || 1)) *
                        100
                      }%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Request Status</CardTitle>
            <CardDescription>Procurement request statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Approved</p>
                    <p className="text-xl text-gray-900">{analytics.requests.approved}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-yellow-600 rounded-full flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Pending</p>
                    <p className="text-xl text-gray-900">{analytics.requests.pending}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
                    <TrendingDown className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Rejected</p>
                    <p className="text-xl text-gray-900">{analytics.requests.rejected}</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Production Timeline */}
      {analytics.timeline.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Production Timeline</CardTitle>
            <CardDescription>Recent production history</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.timeline.slice(0, 10).map((entry, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-900">
                        {new Date(entry.date).toLocaleDateString()}
                      </p>
                      <p className="text-xs text-gray-600">
                        {entry.weight} kg • Grade {entry.grade}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-900">${entry.value.toLocaleString()}</p>
                    <Badge
                      className={
                        entry.grade === 'A'
                          ? 'bg-green-600'
                          : entry.grade === 'B'
                          ? 'bg-blue-600'
                          : 'bg-orange-600'
                      }
                    >
                      Grade {entry.grade}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Performance Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Insights</CardTitle>
          <CardDescription>Key insights and recommendations</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {analytics.quality.gradeA > analytics.quality.gradeB && (
              <div className="flex items-start gap-3 p-4 bg-green-50 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-600 mt-1" />
                <div>
                  <p className="text-gray-900">Excellent Quality Performance</p>
                  <p className="text-sm text-gray-600">
                    Your Grade A production is above average. Keep up the great work!
                  </p>
                </div>
              </div>
            )}

            {parseFloat(approvalRate) >= 80 && (
              <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-lg">
                <Award className="w-5 h-5 text-blue-600 mt-1" />
                <div>
                  <p className="text-gray-900">High Approval Rate</p>
                  <p className="text-sm text-gray-600">
                    Your {approvalRate}% approval rate shows consistent quality and reliability.
                  </p>
                </div>
              </div>
            )}

            {analytics.production.avgPricePerKg > 10 && (
              <div className="flex items-start gap-3 p-4 bg-purple-50 rounded-lg">
                <DollarSign className="w-5 h-5 text-purple-600 mt-1" />
                <div>
                  <p className="text-gray-900">Premium Pricing</p>
                  <p className="text-sm text-gray-600">
                    Your average price of ${analytics.production.avgPricePerKg.toFixed(2)}/kg is
                    above market average.
                  </p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
