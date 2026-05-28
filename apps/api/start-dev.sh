#!/bin/sh

set -e

echo "========================================"
echo "🚀 API 服务启动脚本"
echo "========================================"
echo ""
echo "📁 工作目录: /app/apps/api"
echo "📅 时间: $(date)"
echo ""

cd /app/apps/api

echo "🔍 检查数据库连接 (最多等待 60 秒)..."
for i in {1..30}; do
    if npx prisma db push --skip-generate 2>&1 | head -20; then
        echo "✅ 数据库连接成功"
        break
    fi
    if [ $i -eq 30 ]; then
        echo "❌ 数据库连接超时"
        exit 1
    fi
    echo "⏳ 等待数据库... ($i/30)"
    sleep 2
done

echo ""
echo "🔧 生成 Prisma Client..."
npx prisma generate

echo ""
echo "🗄️  同步数据库结构..."
if [ -d "prisma/migrations" ] && [ "$(ls -A prisma/migrations 2>/dev/null)" ]; then
    echo "📂 找到迁移文件，执行 migrate deploy..."
    npx prisma migrate deploy || {
        echo "⚠️ migrate deploy 失败，尝试使用 db push..."
        npx prisma db push --accept-data-loss
    }
else
    echo "📂 未找到迁移目录，使用 db push 创建表结构..."
    npx prisma db push
fi

echo ""
echo "🌱 导入种子数据 (测试用户 + 示例活动)..."
npx prisma db seed

echo ""
echo "========================================"
echo "✅ 初始化完成！"
echo "========================================"
echo ""
echo "📍 服务信息:"
echo "   API 地址: http://localhost:3001"
echo "   数据库:  PostgreSQL"
echo ""
echo "🔑 测试账号:"
echo "   邮箱: marketer@example.com"
echo "   密码: market123"
echo ""
echo "🚀 启动 NestJS 开发服务器..."
echo "========================================"

cd /app
exec pnpm --filter api dev
