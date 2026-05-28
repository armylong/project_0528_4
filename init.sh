#!/bin/bash

set -e

echo "========================================"
echo "🚀 市场活动报名系统 - 一键启动脚本"
echo "========================================"
echo ""

echo "📦 检查 Docker 环境..."
if ! command -v docker &> /dev/null; then
    echo "❌ 请先安装 Docker: https://docs.docker.com/get-docker/"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ 请先安装 Docker Compose: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker 已安装"
echo ""

echo "🔨 构建 Docker 镜像 (这可能需要几分钟)..."
docker-compose build

echo ""
echo "🚀 启动所有服务..."
docker-compose up -d

echo ""
echo "⏳ 等待服务初始化..."
echo "   API 容器会自动执行:"
echo "   ✅ 数据库连接检查"
echo "   ✅ Prisma Client 生成"
echo "   ✅ 数据库表结构同步"
echo "   ✅ 种子数据导入 (测试用户 + 示例活动)"
echo ""

echo "📋 查看初始化进度..."
echo ""
echo "   打开新终端运行: docker-compose logs -f api"
echo ""

echo "========================================"
echo "✅ 服务已启动！"
echo "========================================"
echo ""
echo "📍 访问地址:"
echo "   前端: http://localhost:3000"
echo "   API:  http://localhost:3001"
echo ""
echo "🔑 测试账号:"
echo "   邮箱: marketer@example.com"
echo "   密码: market123"
echo ""
echo "📊 预置示例活动:"
echo "   活动名称: 2024产品发布会"
echo "   状态: 已发布"
echo "   场次: 主会场 (2个名额)"
echo ""
echo "📋 常用命令:"
echo "   查看所有日志:  docker-compose logs -f"
echo "   查看 API 日志: docker-compose logs -f api"
echo "   查看 Web 日志: docker-compose logs -f web"
echo "   停止服务:     docker-compose down"
echo "   重置数据:     docker-compose down -v"
echo ""
echo "⏰ 首次启动需要等待 API 容器完成初始化 (约 1-2 分钟)"
echo "========================================"
