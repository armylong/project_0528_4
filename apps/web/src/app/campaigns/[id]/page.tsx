'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, TrendingUp, LogOut, Users, Calendar, MapPin, QrCode, UserPlus, TrendingUp as FunnelIcon, CheckCircle, XCircle } from 'lucide-react';

const statusColors: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-700',
  PUBLISHED: 'bg-green-100 text-green-700',
  CLOSED: 'bg-red-100 text-red-700',
};

const statusLabels: Record<string, string> = {
  DRAFT: '草稿',
  PUBLISHED: '已发布',
  CLOSED: '已关闭',
};

export default function CampaignDetailPage() {
  const params = useParams();
  const campaignId = params.id as string;
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();
  const [campaign, setCampaign] = useState<any>(null);
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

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
      const [campaignData, registrationsData, statsData] = await Promise.all([
        api.campaigns.get(campaignId),
        api.registrations.list(campaignId),
        api.stats.getCampaignStats(campaignId),
      ]);
      setCampaign(campaignData);
      setRegistrations(registrationsData);
      setStats(statsData);
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    setActionLoading('publish');
    try {
      await api.campaigns.publish(campaignId);
      await loadData();
    } catch (error) {
      console.error('发布失败:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleClose = async () => {
    setActionLoading('close');
    try {
      await api.campaigns.close(campaignId);
      await loadData();
    } catch (error) {
      console.error('关闭失败:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleGenerateCode = async (registrationId: string) => {
    setActionLoading(registrationId);
    try {
      await api.checkin.generateCode(registrationId);
      await loadData();
    } catch (error) {
      console.error('生成核销码失败:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const handleConvertToLead = async (registrationId: string) => {
    setActionLoading(`lead-${registrationId}`);
    try {
      await api.leads.convert(registrationId);
      await loadData();
    } catch (error) {
      console.error('转线索失败:', error);
    } finally {
      setActionLoading(null);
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

  if (!campaign) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="text-center">活动不存在</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/campaigns">
                <Button variant="ghost" size="icon">
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              </Link>
              <div className="bg-primary rounded-lg p-2">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">{campaign.title}</h1>
              </div>
            </div>
            <Button variant="ghost" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              退出登录
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-wrap items-center gap-4 mb-6">
          <span
            className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[campaign.status]}`}
          >
            {statusLabels[campaign.status]}
          </span>
          {campaign.status === 'DRAFT' && (
            <Button onClick={handlePublish} disabled={actionLoading === 'publish'}>
              {actionLoading === 'publish' ? '发布中...' : '发布活动'}
            </Button>
          )}
          {campaign.status === 'PUBLISHED' && (
            <>
              <Button variant="destructive" onClick={handleClose} disabled={actionLoading === 'close'}>
                {actionLoading === 'close' ? '关闭中...' : '关闭活动'}
              </Button>
              <Link href={`/register/${campaignId}`}>
                <Button variant="outline">查看报名页</Button>
              </Link>
              <Link href={`/campaigns/${campaignId}/checkin`}>
                <Button variant="secondary">签到核销</Button>
              </Link>
              <Link href={`/campaigns/${campaignId}/funnel`}>
                <Button variant="secondary">
                  <FunnelIcon className="h-4 w-4 mr-2" />
                  转化漏斗
                </Button>
              </Link>
            </>
          )}
        </div>

        {stats && (
          <div className="grid gap-4 md:grid-cols-4 mb-6">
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
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="bg-orange-100 p-3 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">整体转化率</p>
                    <p className="text-2xl font-bold">{stats.overallRate}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>活动信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm text-gray-500">描述</p>
                <p className="text-gray-900">{campaign.description || '暂无描述'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-2">场次</p>
                {campaign.sessions?.map((session: any, index: number) => (
                  <div key={session.id} className="border rounded-lg p-3 mb-2">
                    <div className="flex items-center justify-between">
                      <p className="font-medium">{session.name}</p>
                      <span className="text-sm text-gray-500">
                        {session.usedCapacity}/{session.capacity} 人
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <span className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(session.startTime).toLocaleString('zh-CN')}
                      </span>
                      {session.location && (
                        <span className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          {session.location}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>报名列表 ({registrations.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {registrations.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Users className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                  <p>暂无报名记录</p>
                </div>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {registrations.map((reg) => (
                    <div key={reg.id} className="border rounded-lg p-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium">{reg.name}</p>
                          <p className="text-sm text-gray-500">{reg.phone}</p>
                          {reg.company && (
                            <p className="text-sm text-gray-500">{reg.company}</p>
                          )}
                        </div>
                        <div className="flex flex-col gap-1">
                          {reg.checkinCode ? (
                            <div className="flex items-center gap-1">
                              {reg.checkinCode.used ? (
                                <span className="text-xs text-green-600 flex items-center">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  已签到
                                </span>
                              ) : (
                                <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                                  码: {reg.checkinCode.code}
                                </span>
                              )}
                            </div>
                          ) : campaign.status === 'PUBLISHED' ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleGenerateCode(reg.id)}
                              disabled={actionLoading === reg.id}
                            >
                              <QrCode className="h-3 w-3 mr-1" />
                              生成码
                            </Button>
                          ) : null}
                          {reg.checkinCode?.used && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleConvertToLead(reg.id)}
                              disabled={actionLoading === `lead-${reg.id}`}
                            >
                              <UserPlus className="h-3 w-3 mr-1" />
                              转线索
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
