'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Calendar, MapPin, Users, CheckCircle, ArrowLeft, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default function RegisterPage() {
  const params = useParams();
  const campaignId = params.id as string;
  const [campaign, setCampaign] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [jobTitle, setJobTitle] = useState('');

  useEffect(() => {
    if (campaignId) {
      loadCampaign();
    }
  }, [campaignId]);

  const loadCampaign = async () => {
    try {
      const data = await api.campaigns.getPublic(campaignId);
      setCampaign(data);
      if (data.sessions?.length > 0) {
        setSelectedSessionId(data.sessions[0].id);
      }
    } catch (err: any) {
      setError(err.message || '活动不存在或未发布');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await api.registrations.register({
        sessionId: selectedSessionId,
        name,
        phone,
        email: email || undefined,
        company: company || undefined,
        jobTitle: jobTitle || undefined,
      });
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || '报名失败');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error && !campaign) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <div className="bg-red-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="h-8 w-8 text-red-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">活动不存在</h2>
            <p className="text-gray-500 mb-4">{error}</p>
            <Link href="/login">
              <Button>返回首页</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">报名成功！</h2>
            <p className="text-gray-500">
              您已成功报名「{campaign?.title}」活动
            </p>
            <p className="text-sm text-gray-400 mt-2">
              活动开始前会有工作人员与您联系
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <Link href="/login" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4">
          <ArrowLeft className="h-4 w-4 mr-1" />
          返回
        </Link>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-2xl">{campaign?.title}</CardTitle>
            <CardDescription>{campaign?.description}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Calendar className="h-4 w-4" />
                <span>
                  {campaign?.sessions?.length} 个场次
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Users className="h-4 w-4" />
                <span>
                  剩余名额: {campaign?.sessions?.reduce((acc: number, s: any) => acc + (s.capacity - s.usedCapacity), 0)}
                </span>
              </div>
              {campaign?.sessions?.[0]?.location && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <MapPin className="h-4 w-4" />
                  <span>{campaign.sessions[0].location}</span>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>活动报名</CardTitle>
            <CardDescription>请填写以下信息完成报名</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {campaign?.sessions?.length > 0 && (
                <div className="space-y-2">
                  <Label>选择场次 *</Label>
                  <div className="grid gap-3">
                    {campaign.sessions.map((session: any) => {
                      const remaining = session.capacity - session.usedCapacity;
                      const isFull = remaining <= 0;
                      return (
                        <label
                          key={session.id}
                          className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                            selectedSessionId === session.id
                              ? 'border-primary bg-primary/5'
                              : 'hover:bg-gray-50'
                          } ${isFull ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                          <input
                            type="radio"
                            name="session"
                            value={session.id}
                            checked={selectedSessionId === session.id}
                            onChange={() => !isFull && setSelectedSessionId(session.id)}
                            disabled={isFull}
                            className="mr-3"
                          />
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <span className="font-medium">{session.name}</span>
                              <span className={`text-sm ${isFull ? 'text-red-500' : 'text-green-600'}`}>
                                {isFull ? '已满' : `剩余 ${remaining} 个名额`}
                              </span>
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                              {new Date(session.startTime).toLocaleString('zh-CN')}
                              {session.location && ` · ${session.location}`}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">姓名 *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="请输入姓名"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">手机号 *</Label>
                  <Input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="请输入手机号"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">邮箱</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="请输入邮箱"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="company">公司</Label>
                  <Input
                    id="company"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="请输入公司名称"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="jobTitle">职位</Label>
                  <Input
                    id="jobTitle"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="请输入职位"
                  />
                </div>
              </div>

              {error && (
                <div className="text-sm text-destructive bg-destructive/10 p-3 rounded">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? '提交中...' : '立即报名'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
