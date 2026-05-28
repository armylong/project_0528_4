'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/auth-context';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowLeft, TrendingUp, LogOut, QrCode, CheckCircle, XCircle, User, Phone, Building2 } from 'lucide-react';

export default function CheckinPage() {
  const params = useParams();
  const campaignId = params.id as string;
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();
  const [campaign, setCampaign] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<{
    success: boolean;
    message: string;
    registration?: any;
    alreadyCheckedIn?: boolean;
  } | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
      return;
    }

    if (user && campaignId) {
      loadCampaign();
    }
  }, [user, isLoading, campaignId, router]);

  const loadCampaign = async () => {
    try {
      const data = await api.campaigns.get(campaignId);
      setCampaign(data);
    } catch (err: any) {
      setError(err.message || '加载活动失败');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setError('');
    setResult(null);
    setVerifying(true);

    try {
      const data = await api.checkin.verifyCode(code.trim().toUpperCase());
      setResult(data);
      setCode('');
    } catch (err: any) {
      setError(err.message || '核销失败');
    } finally {
      setVerifying(false);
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

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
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
                <h1 className="text-xl font-bold text-gray-900">签到核销</h1>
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

      <main className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <QrCode className="h-6 w-6" />
              输入核销码
            </CardTitle>
            <CardDescription>输入报名者的核销码进行签到</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleVerify} className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Label htmlFor="code">核销码</Label>
                  <Input
                    id="code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="例如: A1B2C3"
                    className="text-2xl font-mono tracking-wider text-center"
                    maxLength={8}
                  />
                </div>
              </div>
              {error && (
                <div className="flex items-center gap-2 text-sm text-destructive bg-destructive/10 p-3 rounded">
                  <XCircle className="h-4 w-4" />
                  {error}
                </div>
              )}
              <Button type="submit" className="w-full" disabled={verifying || !code.trim()}>
                {verifying ? '核销中...' : '确认签到'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {result && (
          <Card className={result.alreadyCheckedIn ? 'border-yellow-200' : 'border-green-200'}>
            <CardHeader className={result.alreadyCheckedIn ? 'bg-yellow-50' : 'bg-green-50'}>
              <div className="flex items-center gap-3">
                {result.alreadyCheckedIn ? (
                  <div className="bg-yellow-100 rounded-full p-2">
                    <CheckCircle className="h-6 w-6 text-yellow-600" />
                  </div>
                ) : (
                  <div className="bg-green-100 rounded-full p-2">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                  </div>
                )}
                <div>
                  <CardTitle className={result.alreadyCheckedIn ? 'text-yellow-800' : 'text-green-800'}>
                    {result.message}
                  </CardTitle>
                  {result.alreadyCheckedIn && (
                    <CardDescription className="text-yellow-600">
                      该核销码已在之前使用过
                    </CardDescription>
                  )}
                </div>
              </div>
            </CardHeader>
            {result.registration && (
              <CardContent className="pt-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <User className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">姓名</p>
                      <p className="font-medium">{result.registration.name}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Phone className="h-5 w-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">手机号</p>
                      <p className="font-medium">{result.registration.phone}</p>
                    </div>
                  </div>
                  {result.registration.company && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <Building2 className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">公司</p>
                        <p className="font-medium">{result.registration.company}</p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            )}
          </Card>
        )}
      </main>
    </div>
  );
}
