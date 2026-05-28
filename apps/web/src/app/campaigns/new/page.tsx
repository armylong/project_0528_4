'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Plus, Trash2, TrendingUp, LogOut } from 'lucide-react';
import Link from 'next/link';

interface Session {
  id?: string;
  name: string;
  startTime: string;
  endTime: string;
  capacity: number;
  location?: string;
}

export default function NewCampaignPage() {
  const { user, logout, isLoading } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [sessions, setSessions] = useState<Session[]>([
    { name: '主会场', startTime: '', endTime: '', capacity: 2, location: '' },
  ]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  const addSession = () => {
    setSessions([
      ...sessions,
      { name: '', startTime: '', endTime: '', capacity: 10, location: '' },
    ]);
  };

  const removeSession = (index: number) => {
    if (sessions.length > 1) {
      setSessions(sessions.filter((_, i) => i !== index));
    }
  };

  const updateSession = (index: number, field: keyof Session, value: string | number) => {
    const newSessions = [...sessions];
    newSessions[index] = { ...newSessions[index], [field]: value };
    setSessions(newSessions);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const data = {
        title,
        description: description || undefined,
        sessions: sessions.map((s) => ({
          name: s.name,
          startTime: new Date(s.startTime).toISOString(),
          endTime: new Date(s.endTime).toISOString(),
          capacity: s.capacity,
          location: s.location || undefined,
        })),
      };

      await api.campaigns.create(data);
      router.push('/campaigns');
    } catch (err: any) {
      setError(err.message || '创建活动失败');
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

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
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
                <h1 className="text-xl font-bold text-gray-900">新建活动</h1>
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
        <form onSubmit={handleSubmit}>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>基本信息</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">活动标题 *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="请输入活动标题"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">活动描述</Label>
                <Input
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="请输入活动描述"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>场次设置</CardTitle>
              <Button type="button" variant="secondary" size="sm" onClick={addSession}>
                <Plus className="h-4 w-4 mr-1" />
                添加场次
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              {sessions.map((session, index) => (
                <div key={index} className="border rounded-lg p-4 relative">
                  {sessions.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2 text-destructive hover:text-destructive"
                      onClick={() => removeSession(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <Label>场次名称 *</Label>
                      <Input
                        value={session.name}
                        onChange={(e) => updateSession(index, 'name', e.target.value)}
                        placeholder="例如：主会场"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>地点</Label>
                      <Input
                        value={session.location || ''}
                        onChange={(e) => updateSession(index, 'location', e.target.value)}
                        placeholder="例如：线上会议"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>开始时间 *</Label>
                      <Input
                        type="datetime-local"
                        value={session.startTime}
                        onChange={(e) => updateSession(index, 'startTime', e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>结束时间 *</Label>
                      <Input
                        type="datetime-local"
                        value={session.endTime}
                        onChange={(e) => updateSession(index, 'endTime', e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>名额 *</Label>
                      <Input
                        type="number"
                        min="1"
                        value={session.capacity}
                        onChange={(e) => updateSession(index, 'capacity', parseInt(e.target.value) || 1)}
                        placeholder="请输入名额数量"
                        required
                      />
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {error && (
            <div className="text-sm text-destructive bg-destructive/10 p-3 rounded mb-4">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3">
            <Link href="/campaigns">
              <Button variant="secondary">取消</Button>
            </Link>
            <Button type="submit" disabled={loading}>
              {loading ? '创建中...' : '创建活动'}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}
