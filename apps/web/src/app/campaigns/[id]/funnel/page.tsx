'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, TrendingUp, LogOut, Users, CheckCircle, UserPlus, ChevronRight } from 'lucide-react';

export default function FunnelPage() {
  const params = useParams();
  const campaignId = params.id as string;
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();
  const [campaign, setCampaign] = useState<any>(null);
  const [funnel, setFunnel] = useState<any>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
      return;
    }

    if (user && campaignId) {
      loadData();
    }
  }, [user, isLoading, campaignId, router]);

  const loadData = async () => {
    try {
      const [campaignData, funnelData, statsData] = await Promise.all([
        api.campaigns.get(campaignId),
        api.stats.getFunnel(campaignId),
        api.stats.getCampaignStats(campaignId),
      ]);
      setCampaign(campaignData);
      setFunnel(funnelData);
      setStats(statsData);
    } catch (err: any) {
      setError(err.message || '加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  if (isLoading || !user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href={`/campaigns/${campaignId}`}>
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div className="bg-primary rounded-lg p-2">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">转化漏斗</h1>
                <p className="text-sm text-gray-500">{campaign?.title}</p>
              </div>
            </div>
            <Button variant="ghost" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              退出登录
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {stats && (
          <div className="grid gap-4 md:grid-cols-3 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-blue-100 p-3 rounded-lg">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">报名人数</p>
                    <p className="text-2xl font-bold">{stats.registrations}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-green-100 p-3 rounded-lg">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">签到人数</p>
                    <p className="text-2xl font-bold">{stats.checkins}</p>
                    <p className="text-xs text-gray-400">转化率 {stats.registrationToCheckinRate}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-purple-100 p-3 rounded-lg">
                    <UserPlus className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">线索数量</p>
                    <p className="text-2xl font-bold">{stats.leads}</p>
                    <p className="text-xs text-gray-400">签到转线索 {stats.checkinToLeadRate}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Card>
          <CardHeader>
            <CardTitle>转化漏斗图</CardTitle>
            <CardDescription>展示从报名到线索的完整转化链路</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center space-y-2">
              {funnel?.steps?.map((step: any, index: number) => {
                const maxCount = funnel.steps[0]?.count || 1;
                const widthPercent = (step.count / maxCount) * 100;
                
                const colors = [
                  'bg-blue-500',
                  'bg-green-500',
                  'bg-purple-500',
                ];
                
                const icons = [
                  <Users key="users" className="h-6 w-6" />,
                  <CheckCircle key="check" className="h-6 w-6" />,
                  <UserPlus key="lead" className="h-6 w-6" />,
                ];

                return (
                  <div key={step.name} className="w-full">
                    <div className="relative">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className={`${colors[index]} text-white p-1.5 rounded`}>
                            {icons[index]}
                          </div>
                          <span className="font-medium text-gray-900">{step.name}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-lg font-bold text-gray-900">{step.count}</span>
                          <span className="text-sm text-gray-500 ml-1">人</span>
                          {index > 0 && (
                            <span className="text-sm text-green-600 ml-2">
                              ({step.percentage}% 转化)
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="h-12 bg-gray-100 rounded-lg overflow-hidden">
                        <div
                          className={`h-full ${colors[index]} rounded-lg transition-all duration-500 flex items-center justify-center`}
                          style={{ width: `${Math.max(widthPercent, 5)}%` }}
                        >
                          <span className="text-white font-medium">
                            {step.count > 0 ? `${step.percentage}%` : '0%'}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {index < funnel.steps.length - 1 && (
                      <div className="flex justify-center my-2">
                        <ChevronRight className="h-6 w-6 text-gray-300" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-8 pt-6 border-t">
              <h4 className="font-medium text-gray-900 mb-4">转化总结</h4>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-600">报名 → 签到</p>
                  <p className="text-2xl font-bold text-blue-800">
                    {stats?.registrationToCheckinRate || 0}%
                  </p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <p className="text-sm text-purple-600">签到 → 线索</p>
                  <p className="text-2xl font-bold text-purple-800">
                    {stats?.checkinToLeadRate || 0}%
                  </p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg md:col-span-2">
                  <p className="text-sm text-green-600">整体转化率 (报名 → 线索)</p>
                  <p className="text-3xl font-bold text-green-800">
                    {stats?.overallRate || 0}%
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
